{!! '<'.'?xml version="1.0" encoding="UTF-8"?>' !!}
@php
    $title = $account->meta('show_title') ?: __('History Portal stories');
    $about = $account->meta('show_description') ?: __('History lessons from History Portal, told as stories.');
    $author = $account->meta('author') ?: ($account->user?->name ?? 'History Portal');
    $cover = $account->meta('cover_url') ?: $episodes->first()?->socialRender?->lesson?->posterUrl();
@endphp
<rss version="2.0" xmlns:itunes="http://www.itunes.com/dtds/podcast-1.0.dtd" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
    <title>{{ $title }}</title>
    <link>{{ url('/') }}</link>
    <atom:link href="{{ url()->current() }}" rel="self" type="application/rss+xml" />
    <description>{{ $about }}</description>
    <language>{{ $account->meta('language') ?: 'en' }}</language>
    <itunes:author>{{ $author }}</itunes:author>
    <itunes:summary>{{ $about }}</itunes:summary>
    <itunes:explicit>false</itunes:explicit>
    <itunes:category text="History" />
    <itunes:type>episodic</itunes:type>
    @if ($account->meta('owner_email'))
    <itunes:owner>
        <itunes:name>{{ $author }}</itunes:name>
        <itunes:email>{{ $account->meta('owner_email') }}</itunes:email>
    </itunes:owner>
    @endif
    @if ($cover)
    <itunes:image href="{{ $cover }}" />
    <image><url>{{ $cover }}</url><title>{{ $title }}</title><link>{{ url('/') }}</link></image>
    @endif
@foreach ($episodes as $post)
@php($render = $post->socialRender)
    <item>
        <title>{{ $post->title ?: $render->lesson->title }}</title>
        <description>{{ $post->caption }}</description>
        <link>{{ url('/'.$render->lesson->lesson_code) }}</link>
        <guid isPermaLink="false">historyportal-social-{{ $post->id }}</guid>
        <pubDate>{{ ($post->published_at ?? $post->created_at)->toRfc2822String() }}</pubDate>
        <enclosure url="{{ $render->url() }}" length="{{ (int) @filesize((string) $render->absolutePath()) }}" type="audio/mpeg" />
        <itunes:duration>{{ (int) round((float) $render->seconds) }}</itunes:duration>
        <itunes:image href="{{ $render->lesson->posterUrl() }}" />
        <itunes:explicit>false</itunes:explicit>
    </item>
@endforeach
</channel>
</rss>
