<?php

declare(strict_types=1);

namespace App\Livewire\Teacher;

use App\Models\Lesson;
use App\Models\Series;
use Illuminate\Database\Eloquent\Collection;
use Livewire\Attributes\Computed;
use Livewire\Attributes\Validate;
use Livewire\Component;

/**
 * One series, for its owner: its name and description, its seasons and episodes in order, and the link that
 * plays them. Every change here can be undone here (add back, move back, rename).
 */
class SeriesManage extends Component
{
    public Series $series;

    #[Validate('required|string|max:'.Series::TITLE_MAX_CHARS)]
    public string $title = '';

    #[Validate('nullable|string|max:'.Series::DESCRIPTION_MAX_CHARS)]
    public string $description = '';

    public function mount(Series $series): void
    {
        abort_unless($this->owns($series), 403);

        $this->series = $series;
        $this->title = $series->title;
        $this->description = (string) $series->description;
    }

    private function owns(Series $series): bool
    {
        $user = auth()->user();

        return $user !== null && ($user->isAdmin() || (int) $series->teacher_id === (int) $user->id);
    }

    /** @return Collection<int, Lesson> */
    #[Computed]
    public function episodes(): Collection
    {
        return $this->series->episodes()->with('firstScene')->get();
    }

    /** The owner's lessons that are not in this series, newest first: what "Add a lesson" offers. */
    #[Computed]
    public function available(): Collection
    {
        return Lesson::query()
            ->where('teacher_id', $this->series->teacher_id)
            ->where(fn ($q) => $q->whereNull('series_id')->orWhere('series_id', '!=', $this->series->id))
            ->with('series:id,title')
            ->latest()
            ->limit(200)
            ->get(['id', 'title', 'topic', 'series_id']);
    }

    public function save(): void
    {
        $this->validate();
        $this->series->update(['title' => trim($this->title), 'description' => trim($this->description) ?: null]);
        $this->dispatch('toast', message: __('Saved.'));
    }

    public function add(int $lessonId): void
    {
        $lesson = Lesson::where('teacher_id', $this->series->teacher_id)->findOrFail($lessonId);
        $this->series->add($lesson);
        $this->refreshLists();
    }

    public function remove(int $lessonId): void
    {
        $lesson = $this->series->episodes()->findOrFail($lessonId);
        $this->series->remove($lesson);
        $this->refreshLists();
    }

    /** Move an episode to another season; one past the last season opens a new one. */
    public function season(int $lessonId, int $season): void
    {
        $lesson = $this->series->episodes()->findOrFail($lessonId);
        $this->series->moveToSeason($lesson, $season);
        $this->refreshLists();
    }

    /** Move an episode one place earlier (-1) or later (+1) inside its season. */
    public function move(int $lessonId, int $by): void
    {
        $season = (int) $this->series->episodes()->findOrFail($lessonId)->season_number;
        $ids = $this->series->episodes()->where('season_number', $season)->pluck('id')->all();
        $from = array_search($lessonId, $ids, true);
        $to = $from === false ? false : $from + ($by < 0 ? -1 : 1);
        if ($from === false || $to < 0 || $to >= count($ids)) {
            return;
        }

        [$ids[$from], $ids[$to]] = [$ids[$to], $ids[$from]];
        $this->series->reorder($ids);
        $this->refreshLists();
    }

    public function delete(): mixed
    {
        $this->series->delete();

        return $this->redirectRoute('teacher.lessons.index');
    }

    private function refreshLists(): void
    {
        unset($this->episodes, $this->available);
    }

    public function render()
    {
        return view('livewire.teacher.series-manage')
            ->layout('components.layouts.app', ['title' => $this->series->title]);
    }
}
