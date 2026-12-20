<?php

declare(strict_types=1);

/*
|--------------------------------------------------------------------------
| Share to social media (Publish menu)
|--------------------------------------------------------------------------
|
| One developer app per platform, made once by the site owner; each teacher then connects their own
| account to it from Settings > Social accounts. A platform with no app filled in shows "Not set up yet".
| The redirect URI to register with each platform is APP_URL + /social/{platform}/callback.
|
|   TikTok     developers.tiktok.com, Content Posting API, scopes user.info.basic + video.publish.
|              Until TikTok audits the app every post is private (SELF_ONLY).
|   Instagram  developers.facebook.com, "Instagram API with Instagram Login", permissions
|              instagram_business_basic + instagram_business_content_publish. Needs a Business or
|              Creator account; Meta fetches the video from our public storage URL.
|   YouTube    console.cloud.google.com, YouTube Data API v3, OAuth client (web). Until Google audits
|              the project, every upload is locked to private.
|   Vimeo      developer.vimeo.com, an app with the upload scope (Vimeo approves it by request).
|
*/

return [
    'tiktok' => [
        'client_id' => env('TIKTOK_CLIENT_KEY'),
        'client_secret' => env('TIKTOK_CLIENT_SECRET'),
    ],
    'instagram' => [
        'client_id' => env('INSTAGRAM_APP_ID'),
        'client_secret' => env('INSTAGRAM_APP_SECRET'),
        'graph_version' => env('INSTAGRAM_GRAPH_VERSION', 'v23.0'),
    ],
    'youtube' => [
        'client_id' => env('YOUTUBE_CLIENT_ID'),
        'client_secret' => env('YOUTUBE_CLIENT_SECRET'),
    ],
    'vimeo' => [
        'client_id' => env('VIMEO_CLIENT_ID'),
        'client_secret' => env('VIMEO_CLIENT_SECRET'),
    ],

    /** A short runs to about this many seconds of narration. TikTok, Reels and YouTube Shorts all take it. */
    'short_seconds' => 55,

    /** Seconds the closing card with the lesson link stays up at the end of a short. */
    'end_card_seconds' => 3.5,
];
