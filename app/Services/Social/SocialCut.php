<?php

declare(strict_types=1);

namespace App\Services\Social;

use Illuminate\Support\Facades\Process;
use RuntimeException;

/**
 * ffmpeg work for social renders: pictures with a slow camera move, optional burned-in captions, a closing card,
 * one narration track. Each beat is encoded on its own and the beats are then joined, so a whole lesson of a
 * hundred shots never becomes one giant filter graph.
 *
 * A beat:  ['image' => '/abs/pic.webp', 'seconds' => 4.2, 'move' => 'push', 'caption' => 'In 1271 …']
 *
 * Moves follow the shot camera's names (App\Services\Support\ShotCamera): push, pull, pan-l, pan-r, tilt-up,
 * tilt-down, hold. The picture always covers the frame; an upright short crops the middle of a wide picture and
 * pans across it.
 */
final class SocialCut
{
    /** How much bigger than the frame the picture is, so a pan has room to travel. */
    private const ROOM = 1.18;

    private const FONT = 'fonts/comic-lettering/ComicRomaLettering-Bold.ttf';

    public function __construct(
        private readonly string $workDir,
        private readonly string $ffmpeg = 'ffmpeg',
        private readonly string $ffprobe = 'ffprobe',
    ) {}

    public static function make(string $workDir): self
    {
        return new self($workDir, (string) config('services.ffmpeg.path', 'ffmpeg'), (string) config('services.ffmpeg.probe_path', 'ffprobe'));
    }

    /**
     * Join audio files one after the other with a short pause between, as one WAV. Returns each file's start and
     * length in the joined track.
     *
     * @param  list<string>  $files
     * @return list<array{start: float, seconds: float}>
     */
    public function joinAudio(array $files, float $gap, string $out): array
    {
        if ($files === []) {
            throw new RuntimeException('No audio to join.');
        }
        $list = $this->workDir.'/audio-'.uniqid().'.txt';
        $silence = $this->workDir.'/gap.wav';
        if ($gap > 0) {
            $this->run([$this->ffmpeg, '-y', '-f', 'lavfi', '-i', 'anullsrc=r=44100:cl=stereo', '-t', (string) $gap, $silence]);
        }
        $lines = [];
        $timing = [];
        $at = 0.0;
        foreach ($files as $i => $file) {
            $wav = $this->workDir.'/part-'.$i.'.wav';
            $this->run([$this->ffmpeg, '-y', '-i', $file, '-ar', '44100', '-ac', '2', $wav]);
            $seconds = $this->duration($wav);
            $timing[] = ['start' => $at, 'seconds' => $seconds];
            $lines[] = "file '".str_replace("'", "'\\''", $wav)."'";
            $at += $seconds;
            if ($gap > 0 && $i < count($files) - 1) {
                $lines[] = "file '".str_replace("'", "'\\''", $silence)."'";
                $at += $gap;
            }
        }
        file_put_contents($list, implode("\n", $lines)."\n");
        $this->run([$this->ffmpeg, '-y', '-f', 'concat', '-safe', '0', '-i', $list, '-c', 'copy', $out]);

        return $timing;
    }

    /** The narration as a podcast MP3: evened out to -16 LUFS, the level Spotify and Apple ask for. */
    public function mp3(string $wav, string $out): float
    {
        $this->run([$this->ffmpeg, '-y', '-i', $wav, '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11', '-ar', '44100', '-c:a', 'libmp3lame', '-b:a', '128k', $out]);

        return $this->duration($out);
    }

    /**
     * Make the video.
     *
     * @param  list<array{image: string, seconds: float, move?: string, caption?: string|null}>  $beats
     * @param  array{image: ?string, title: string, link: string, seconds: float}|null  $endCard
     * @param  \Closure(float): void|null  $progress  told after each beat how far the pictures are (0 to 1)
     */
    public function video(array $beats, ?string $audio, int $width, int $height, int $fps, ?array $endCard, string $out, ?\Closure $progress = null): float
    {
        if ($beats === []) {
            throw new RuntimeException('No pictures to make a video from.');
        }
        $parts = [];
        foreach ($beats as $i => $beat) {
            $part = $this->workDir.sprintf('/beat-%04d.mp4', $i);
            $this->beat($beat, $width, $height, $fps, $part);
            $parts[] = $part;
            if ($progress !== null) {
                $progress(($i + 1) / count($beats));
            }
        }
        if ($endCard !== null) {
            $part = $this->workDir.'/beat-end.mp4';
            $this->endCard($endCard, $width, $height, $fps, $part);
            $parts[] = $part;
        }
        $list = $this->workDir.'/video.txt';
        file_put_contents($list, implode("\n", array_map(fn (string $p): string => "file '".str_replace("'", "'\\''", $p)."'", $parts))."\n");
        $silent = $this->workDir.'/silent.mp4';
        $this->run([$this->ffmpeg, '-y', '-f', 'concat', '-safe', '0', '-i', $list, '-c', 'copy', $silent]);

        $cmd = [$this->ffmpeg, '-y', '-i', $silent];
        if ($audio !== null) {
            // apad: the narration ends before the closing card does; the card plays on in silence.
            $cmd = [...$cmd, '-i', $audio, '-map', '0:v', '-map', '1:a', '-af', 'apad', '-c:a', 'aac', '-b:a', '160k', '-shortest'];
        }
        $this->run([...$cmd, '-c:v', 'copy', '-movflags', '+faststart', $out]);

        return $this->duration($out);
    }

    /** @param array{image: string, seconds: float, move?: string, caption?: string|null} $beat */
    private function beat(array $beat, int $w, int $h, int $fps, string $out): void
    {
        $seconds = max(0.5, (float) $beat['seconds']);
        $filters = [$this->motion((string) ($beat['move'] ?? 'push'), $w, $h, $seconds)];
        foreach ($this->captionFilters((string) ($beat['caption'] ?? ''), $w, $h) as $f) {
            $filters[] = $f;
        }
        $filters[] = "fps={$fps}";
        $filters[] = 'format=yuv420p';
        $this->run([
            $this->ffmpeg, '-y', '-loop', '1', '-framerate', (string) $fps, '-t', sprintf('%.3f', $seconds), '-i', $beat['image'],
            '-vf', implode(',', $filters), '-frames:v', (string) max(1, (int) round($seconds * $fps)),
            '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-r', (string) $fps, '-an', $out,
        ]);
    }

    /** The picture covering a frame ROOM times bigger, then a moving crop of the frame's size. */
    public function motion(string $move, int $w, int $h, float $seconds): string
    {
        $bw = (int) (ceil($w * self::ROOM / 2) * 2);
        $bh = (int) (ceil($h * self::ROOM / 2) * 2);
        $cover = "scale={$bw}:{$bh}:force_original_aspect_ratio=increase:flags=lanczos,crop={$bw}:{$bh}";
        $d = sprintf('%.3f', max(0.5, $seconds));
        $p = "min(t/{$d}\\,1)";
        $ease = "(0.5-0.5*cos(PI*{$p}))";
        $mx = $bw - $w;
        $my = $bh - $h;

        return match ($move) {
            'pan-l', 'truck-l' => "{$cover},crop={$w}:{$h}:x='{$mx}*(1-{$ease})':y={$my}/2",
            'pan-r', 'truck-r' => "{$cover},crop={$w}:{$h}:x='{$mx}*{$ease}':y={$my}/2",
            'tilt-up' => "{$cover},crop={$w}:{$h}:x={$mx}/2:y='{$my}*(1-{$ease})'",
            'tilt-down' => "{$cover},crop={$w}:{$h}:x={$mx}/2:y='{$my}*{$ease}'",
            'hold' => "{$cover},crop={$w}:{$h}",
            // push: from the whole ROOM picture in to the frame; pull: the other way round.
            'pull' => "{$cover},scale=w='2*ceil(({$w}+{$mx}*{$ease})/2)':h='2*ceil(({$h}+{$my}*{$ease})/2)':eval=frame:flags=bicubic,crop={$w}:{$h}",
            default => "{$cover},scale=w='2*ceil(({$bw}-{$mx}*{$ease})/2)':h='2*ceil(({$bh}-{$my}*{$ease})/2)':eval=frame:flags=bicubic,crop={$w}:{$h}",
        };
    }

    /**
     * A caption as big comic lettering in the lower third, one drawtext per line so each line centres on its
     * own. Each line's text goes through a file, so no quote or colon in the narration can break the filter.
     *
     * @return list<string>
     */
    public function captionFilters(string $caption, int $w, int $h): array
    {
        $caption = trim($caption);
        if ($caption === '') {
            return [];
        }
        $size = (int) round($w * 0.062);
        $perLine = max(12, (int) floor($w / ($size * 0.55)));
        $lines = explode("\n", wordwrap($caption, $perLine, "\n", true));
        $font = $this->escape(public_path(self::FONT));
        $lineHeight = (int) round($size * 1.2);
        $top = (int) round($h * 0.70) - (int) round(count($lines) * $lineHeight / 2);
        $filters = [];
        foreach ($lines as $i => $line) {
            $file = $this->workDir.'/cap-'.uniqid('', true).'.txt';
            file_put_contents($file, $line);
            $y = $top + $i * $lineHeight;
            $filters[] = "drawtext=fontfile='{$font}':textfile='{$this->escape($file)}':fontsize={$size}:fontcolor=white:borderw=".max(3, (int) round($size / 12)).":bordercolor=black:x=(w-text_w)/2:y={$y}";
        }

        return $filters;
    }

    /** @param array{image: ?string, title: string, link: string, seconds: float} $card */
    private function endCard(array $card, int $w, int $h, int $fps, string $out): void
    {
        $seconds = max(1.0, (float) $card['seconds']);
        $input = $card['image'] !== null && is_file($card['image'])
            ? ['-loop', '1', '-framerate', (string) $fps, '-t', (string) $seconds, '-i', $card['image']]
            : ['-f', 'lavfi', '-t', (string) $seconds, '-i', "color=c=0x0f172a:s={$w}x{$h}:r={$fps}"];
        $font = $this->escape(public_path(self::FONT));
        $titleFile = $this->workDir.'/end-title.txt';
        $linkFile = $this->workDir.'/end-link.txt';
        $titleSize = (int) round($w * 0.07);
        file_put_contents($titleFile, wordwrap($card['title'], max(10, (int) floor($w / ($titleSize * 0.55))), "\n", true));
        file_put_contents($linkFile, $card['link']);
        $linkSize = (int) round($w * 0.055);
        $filters = [
            "scale={$w}:{$h}:force_original_aspect_ratio=increase,crop={$w}:{$h}",
            'gblur=sigma=18',
            'eq=brightness=-0.12',
            'drawbox=x=0:y=0:w=iw:h=ih:color=black@0.45:t=fill',
            "drawtext=fontfile='{$font}':textfile='{$this->escape($titleFile)}':fontsize={$titleSize}:fontcolor=white:borderw=3:bordercolor=black:x=(w-text_w)/2:y=h*0.40-text_h/2",
            // The link in the theme's amber (#f59e0b).
            "drawtext=fontfile='{$font}':textfile='{$this->escape($linkFile)}':fontsize={$linkSize}:fontcolor=0xf59e0b:borderw=3:bordercolor=black:x=(w-text_w)/2:y=h*0.58",
            "fade=t=in:st=0:d=0.4",
            "fps={$fps}",
            'format=yuv420p',
        ];
        $this->run([
            $this->ffmpeg, '-y', ...$input, '-vf', implode(',', $filters), '-frames:v', (string) (int) round($seconds * $fps),
            '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-r', (string) $fps, '-an', $out,
        ]);
    }

    public function duration(string $file): float
    {
        $r = Process::timeout(60)->run([$this->ffprobe, '-v', 'error', '-show_entries', 'format=duration', '-of', 'default=nw=1:nk=1', $file]);

        return round((float) trim($r->output()), 3);
    }

    /** A path inside a filter argument: backslash, colon and quote are special there. */
    private function escape(string $path): string
    {
        return str_replace(['\\', ':', "'"], ['\\\\', '\\:', "\\'"], $path);
    }

    /** @param list<string> $cmd */
    private function run(array $cmd): void
    {
        $r = Process::timeout(1800)->run($cmd);
        if (! $r->successful()) {
            throw new RuntimeException('ffmpeg failed: '.mb_substr(trim($r->errorOutput()), -600));
        }
    }
}
