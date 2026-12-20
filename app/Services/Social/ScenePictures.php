<?php

declare(strict_types=1);

namespace App\Services\Social;

use App\Models\Scene;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Storage;

/**
 * The full pictures of a scene, as files ffmpeg can read: each shot's own picture in shot order, then the
 * scene's backdrop. Cut-out layers (figures, props) are left out: on their own they are a figure on nothing.
 *
 * A picture is a public-disk path, a root-relative public file (/library/…) or a URL; a URL is fetched once
 * into the work folder.
 */
final class ScenePictures
{
    public function __construct(private readonly string $workDir) {}

    /** @return list<string> absolute file paths */
    public function of(Scene $scene): array
    {
        $refs = [];
        foreach ((array) ($scene->shots ?? []) as $shot) {
            if (is_array($shot)) {
                $refs[] = $shot['image_path'] ?? $shot['bg_path'] ?? $shot['image_url'] ?? null;
            }
        }
        $refs[] = $scene->image_path;
        $files = [];
        foreach ($refs as $ref) {
            $file = is_string($ref) && $ref !== '' ? $this->file($ref) : null;
            if ($file !== null && ! in_array($file, $files, true)) {
                $files[] = $file;
            }
        }

        return $files;
    }

    public function file(string $ref): ?string
    {
        if (! preg_match('/\.(webp|png|jpe?g|avif)(\?.*)?$/i', $ref)) {
            return null;
        }
        $ref = (string) preg_replace('/\?.*$/', '', $ref);
        // Our own storage URL is a file on this server: read it, don't fetch it.
        $own = rtrim(Storage::disk('public')->url(''), '/').'/';
        if (str_starts_with($ref, $own)) {
            $ref = substr($ref, strlen($own));
        } elseif (preg_match('#^https?://([^/]+)(/.*)$#i', $ref, $m) === 1 && strcasecmp($m[1], (string) parse_url((string) config('app.url'), PHP_URL_HOST)) === 0) {
            // A full URL on this site (asset(), url()): the file is here.
            $ref = $m[2];
        }
        if (preg_match('#^(https?:)?//#i', $ref) === 1) {
            return $this->download(str_starts_with($ref, '//') ? 'https:'.$ref : $ref);
        }
        if (str_starts_with($ref, '/storage/')) {
            $ref = substr($ref, strlen('/storage/'));
        } elseif (str_starts_with($ref, '/')) {
            $public = public_path(ltrim($ref, '/'));

            return is_file($public) ? $public : null;
        }
        $disk = Storage::disk('public');

        return $disk->exists($ref) ? $disk->path($ref) : null;
    }

    private function download(string $url): ?string
    {
        $file = $this->workDir.'/pic-'.substr(sha1($url), 0, 16).'.'.pathinfo((string) parse_url($url, PHP_URL_PATH), PATHINFO_EXTENSION);
        if (is_file($file)) {
            return $file;
        }
        try {
            $response = Http::timeout(60)->get($url);
        } catch (\Throwable $e) {
            report($e);

            return null;
        }
        if (! $response->successful() || $response->body() === '') {
            return null;
        }
        file_put_contents($file, $response->body());

        return $file;
    }
}
