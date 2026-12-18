<?php

declare(strict_types=1);

namespace App\Services\Art;

/**
 * The ONE History Portal illustration style and the single source of its prompt text.
 * Fine black ink line on white, shading only by controlled line hatching (Bart's prompt, 2026-09-26).
 * Never add dense cross-hatching / engraving language: the old etching, engraved and sumi-e styles are what this replaces.
 */
final class HistoryLineStyle
{
    public const KEY = 'history-line';

    public const VERSION = 'history-line@1';

    public const BASE = 'Clean black-and-white historical comic line drawing. High-contrast black lines on white. '
        .'Preserve accurate shapes, proportions, poses, architecture, vehicles, ships, animals and important historical objects. '
        .'Use clear outer contours and only essential interior construction lines. '
        .'Keep useful structural detail in people, clothing, faces, equipment and architecture. '
        .'Simplify landscape, terrain, vegetation, water, sky and distant elements into broad readable shapes with fewer lines. '
        // Shading rule from Bart's own prompt behind the reference images (2026-09-26). It replaces the
        // earlier "no hatching at all" wording: controlled hatching is the look, dense engraving is not.
        .'Add approximately 10 to 14% black coverage, built from lines and never from solid fills. '
        .'Use single-direction hatching for medium shadows and no more than two intersecting directions for deep shadows. '
        .'Keep 65 to 75% white space. Cross-hatching should occupy no more than 20% of the shaded area. '
        .'No solid black fills, no silhouettes, no black masses. No grey wash. No halftone. No graphite texture. '
        .'No decorative micro-detail. No synthetic texture. Keep large areas white and visually quiet. '
        .'If an object is ambiguous, simplify it rather than inventing detail.';

    /** A picture already in the style being changed by a teacher's instruction (the spark). */
    public const KEEP_IN_EDIT = 'Keep the picture in the History Lines style it is in: a confident dark ink contour of varying weight, '
        .'ink fold lines, a few precise lines in the face, transparent watercolour washes with paper tooth and soft blooms. '
        .'No glossy 3D, no airbrush, no blur, no text, no labels.';

    public const SAFETY = 'No readable text, no letters, no labels, no watermark, no gore.';

    /**
     * Both passes folded into one text-to-image prompt, for models that paint in one go (Nano Banana 2 through
     * ElevenLabs). Same rules as INK_PASS + COLOUR_PROMPT + TEXTURE; first written for the ElevenLabs test batch
     * (scripts/elevenlabs-image-test.php), kept here so there is one copy. Sent with the colour anchors.
     */
    public const ONE_PASS = 'Style: a clean educational historical comic illustration in the History Lines style of the reference images. '
        .'Take only the drawing and painting style from the references, never their subjects or composition. '
        .'Confident warm black ink line carries the picture: clear closed outer contours of varying weight, only essential interior lines, '
        .'shadows built from controlled hatching with '.self::HATCHING_RULE.' No solid black fills, no silhouettes, no grey wash. '
        .'Colour sits beneath the ink as transparent watercolour washes with visible blooms, backruns, granulation, tide-lines and paper tooth. '
        .'Selective colour: architecture very light in cream, pale sandstone and light ochre; weathered brown wood; muted turquoise water; '
        .'olive only on vegetation. Roughly 35 to 45% of the picture stays very pale paper. '
        .'Sky is a very pale blue wash, clouds mostly untouched paper with thin contours. '
        .'Bright, editorial, like a good European comic album. Natural, respectful, slightly idealised people, faces drawn with a few precise lines, '
        .'hands with five fingers. Historically accurate clothing, architecture and objects; if unsure, simplify, never invent. '
        .'No muddy wash, no sepia or antique filter, no glossy or 3D rendering, no airbrush, no blur, no haze. '
        .'No readable text, no letters, no labels, no signature, no watermark.';

    /** Source → line master. Reference order: source first, then the two style anchors. */
    public static function convert(string $constraints = ''): string
    {
        return 'Convert reference image 1 into this style, matching the line quality of reference images 2 and 3. '
            .'Preserve the exact composition, camera angle, poses, silhouettes, architecture and object placement of reference image 1. '
            .'Do not invent objects. '.self::BASE.' '.self::SAFETY
            .($constraints !== '' ? ' '.$constraints : '');
    }

    /**
     * Wide empty stage: a scene backdrop that figures are placed on later as layers.
     * Reference order: people anchor, environment anchor, then optional real sources.
     */
    public static function plate(string $scene, string $constraints = ''): string
    {
        return 'A wide 16:9 backdrop for a historical educational comic. '.$scene.' '
            .'Keep the foreground empty for figures to be placed later, no main characters. '
            .'Match the line style of reference images 1 and 2 exactly. '
            .'Follow the architecture and historical details of any further reference images, but leave out their figures. '
            .self::BASE.' '.self::SAFETY
            .($constraints !== '' ? ' '.$constraints : '');
    }

    /**
     * Isolated asset sheet. $items: one short description per cell, top-left → bottom-right.
     * Reference order: people anchor, environment anchor, then optional content references.
     *
     * @param  list<string>  $items
     */
    public static function sheet(array $items, int $rows, int $cols, string $era, string $place, string $view = 'three-quarter', bool $figures = false): string
    {
        $count = $rows * $cols;
        $list = implode('; ', array_map(
            fn (int $i, string $description) => 'cell '.($i + 1).': '.$description,
            array_keys($items),
            $items,
        ));
        $figure = $figures
            ? ' Full body, feet visible, all standing on the same invisible ground line, neutral expression, respectful non-caricatured features.'
                .' The whole figure, from the top of the head to the soles of both feet, sits inside its own cell with clear white margin all round;'
                .' the figure takes at most 85% of the cell height. Never crop a figure at the cell edge.'
            : '';

        return "A {$rows}x{$cols} sheet of {$count} separate isolated items for a historical educational comic, {$era}, {$place}. {$list}. "
            .'Each item alone and centred in its own equal cell on a pure white background, with a wide white margin, '
            .'not touching the cell edges or other items. No ground, no floor, no cast shadow, no background scenery, no frames, no grid lines. '
            ."All items drawn at the same eye-level {$view} view.{$figure} "
            .'Closed continuous outer contour around every item. Match the line style of reference images 1 and 2 exactly. '
            .'Follow shapes and historical details of any further reference images. '
            .self::BASE.' '.self::SAFETY;
    }

    // ── The two-pass History Lines restyle ──────────────────────────────────────────────────────
    // Source of the wording: the History Lines framework, Memory/historyportal/topics/history-lines/notes.md
    // (updated 2026-10-17; COLOUR-PASS.md of 2026-10-15 supersedes the old soft-pencil STYLE.md).
    // Pass 1 draws the ink from the source; pass 2 edits THAT ink into watercolour. Never colour the source directly.

    /** Bart's hatching rule, verbatim (2026-10-20, "our first pass is too much of nothing"). */
    public const HATCHING_RULE = 'approximately 10 to 14% black coverage. Use single-direction hatching for medium shadows and no more than two '
        .'intersecting directions for deep shadows. Keep 65 to 75% white space. Cross-hatching should occupy no more than 20% of the shaded area.';

    /** Framework pass 1, with the hatching rule; the scene in brackets is the restyle source itself. */
    public const INK_PASS = 'Redraw reference image 1 as a clean black-and-white educational comic illustration. Keep its composition, framing, '
        .'subject, pose, scale and identity exactly; change only the drawing style. Use crisp black contours and controlled hatching, '
        .'with '.self::HATCHING_RULE.' No solid black fills on anything that will need colour (cloaks, crosses, hulls): colour goes '
        .'under the ink. Keep broad areas of white paper and a clear focal action. Draw clouds as large irregular cumulus silhouettes '
        .'with very thin contours, few overlapping forms and nearly white interiors. No colour, grey washes, dense cloud shading, '
        .'text, labels or watermarks.';

    /** Added to the ink pass only while an approved ink style reference is attached (anchors.json). */
    public const INK_REFERENCES = 'The reference images after image 1 show the History Lines line quality and hatching only: '
        .'take their drawing style, never their subjects and never their colour.';

    /** Edit lock, placed before the colour prompt (framework "Edit lock"). */
    public const EDIT_LOCK = 'Use the attached ink drawing as a locked source. Preserve exact canvas size, framing, camera, positions, scale, pose, silhouette and every ink mark. Change only color beneath the drawing. Do not crop, outpaint, recompose or add objects.';

    /** Bart's colour prompt, VERBATIM (framework "Pass 2"). */
    public const COLOUR_PROMPT = 'Color the existing black-and-white comic drawing as a clean educational historical illustration. Preserve all black linework, hatching and cross-hatching exactly. Apply color only as a second pass beneath the ink. Use a restrained watercolor-comic treatment with transparent washes, subtle pigment variation and a bright editorial feel. Keep major architectural surfaces very light, mostly cream, pale sandstone, warm off-white and light ochre. Use weathered brown for wood and boats, clear muted turquoise or blue-green for water, and restrained olive only for vegetation. Use selective color placement rather than coloring every surface. Keep background areas quieter and less saturated. Black ink must remain dominant. Preserve generous light areas and negative space, with roughly 35 to 45% of the image remaining very pale. No muddy wash, no antique filter, no glossy rendering, no heavy grunge, no green architecture and no repainting of linework.';

    /** Cloud addendum, appended after the colour prompt (framework). */
    public const CLOUD_ADDENDUM = 'Keep clouds primarily the white of the paper, with 80–90% of each cloud untouched. Add only an extremely pale transparent cool blue-grey wash beneath selected lower edges and overlaps. Surround them with a very pale blue watercolor sky. Preserve thin cloud contours. No solid white or grey fill, detailed internal texture, heavy shadows, airbrushed gradients, photographic clouds or 3D rendering.';

    /** Bart 2026-10-20 ("I would like more watercolour texture. that's history lines"): overrides the old "very low texture". */
    public const TEXTURE = 'Show real watercolor texture in the washes: blooms, backruns, granulation, tide-lines, paper tooth and uneven glazes. '
        .'No blur and no speckle noise. Reference images after the first show the watercolor look and texture only, never their content.';

    /** Material and geometry lock (framework "practical addendum"). */
    public const GEOMETRY_LOCK = 'Color only things already drawn. Keep dry ground almost white; never introduce water or wave marks. Keep every part of a sculpture—including face, hair and hands—the same stone or metal material. Preserve counted ropes, flag bands, objects, attachments and openings. Use quiet broad washes without added surface patterns.';

    private const ANCHOR_DIR = 'art/style-anchors/history-lines';

    /**
     * The style references of a pass, in attach order after the source image: the files in anchors.json that bart
     * approved as real History Lines (bart, 2026-11-26: the classroom, castle and Caesar plates were not, and went).
     * Pass 1 takes the line references (approved for their drawing only; they are coloured pictures), pass 2 the colour ones. A pass with none approved attaches none: a wrong
     * reference steers the picture harder than no reference. The Python side (tools/shots) reads the same file.
     *
     * @return list<string>
     */
    public static function anchors(int $pass): array
    {
        $manifest = json_decode((string) file_get_contents(dirname(__DIR__, 3).'/resources/'.self::ANCHOR_DIR.'/anchors.json'), true);
        $want = $pass === 1 ? 'ink' : 'colour';

        return array_values(array_column(
            array_filter($manifest['files'] ?? [], fn (array $file) => $file['pass'] === $want && ! empty($file['approved'])),
            'path',
        ));
    }

    /**
     * The style references of a pass as file name => bytes, in attach order.
     *
     * @return array<string, string>
     *
     * @throws \RuntimeException when a listed reference is not on disk
     */
    public static function anchorBytes(int $pass): array
    {
        $out = [];
        foreach (self::anchors($pass) as $file) {
            if (! is_file($path = self::anchorPath($file))) {
                throw new \RuntimeException("History Lines style reference missing ({$file}).");
            }
            $out[$file] = (string) file_get_contents($path);
        }

        return $out;
    }

    public static function anchorPath(string $file): string
    {
        return resource_path(self::ANCHOR_DIR.'/'.$file);
    }

    /** What a figure asset must stay: whole, uncropped, a single subject on plain paper (alpha is cut after pass 2). */
    private static function figureClause(bool $figure): string
    {
        return $figure
            ? ' This is an isolated cut-out asset: show the complete subject, head to feet, nothing cropped at the edges, on plain white paper '
                .'with no ground. Remove tables, crates, floors, shadows and other props baked into the picture unless they are part of the subject itself.'
            : '';
    }

    /** Pass 1: source + ink refs → black ink with hatching. */
    public static function restyleInk(bool $figure = false, string $era = ''): string
    {
        $eraLine = $era !== '' ? " Keep everything correct for {$era}; add nothing that does not belong to that time." : '';

        return self::INK_PASS.(self::anchors(1) !== [] ? ' '.self::INK_REFERENCES : '').$eraLine.self::figureClause($figure).' '.self::SAFETY;
    }

    /**
     * Pass 1 of a NEW picture (the Assets tab's Generate art): the teacher's description drawn as ink, with the hatching
     * rule and its ink share stated. A backdrop is an empty plate; anything else one isolated subject on plain paper,
     * which pass 2 puts on #00FF00 to be keyed out. References: the approved ink anchors, then the lesson's own picture
     * the teacher chose, for its shapes and period details only.
     */
    public static function drawInk(string $what, bool $backdrop, string $era = '', bool $figure = false): string
    {
        $eraLine = $era !== '' ? " Keep everything correct for {$era}; add nothing that does not belong to that time." : '';
        $subject = $backdrop
            ? 'A wide 16:9 backdrop for a historical educational comic: '.$what.' Keep the foreground empty for figures to be placed later, no main characters.'
            : 'One isolated subject for a historical educational comic: '.$what.' Centred alone on plain white paper with a wide white margin, '
                .'no ground, no floor, no cast shadow, no background scenery, closed continuous outer contour.'
                .($figure ? ' Full body, feet visible, neutral expression, respectful non-caricatured features.' : '');

        return $subject.' '.self::BASE.' Black ink only: no colour, no grey wash.'
            .(self::anchors(1) !== [] ? ' The first reference images show the History Lines line quality and hatching only: take their drawing style, never their subjects and never their colour.' : '')
            .' Follow the shapes and historical details of any further reference image, but not its composition.'
            .$eraLine.' '.self::SAFETY;
    }

    /** Pass 2: the pass-1 ink + colour refs + texture ref → watercolour edited from that ink. */
    public static function restyleColour(bool $figure = false): string
    {
        return self::EDIT_LOCK.' '.self::COLOUR_PROMPT.' '.self::CLOUD_ADDENDUM.' '.self::TEXTURE.' '.self::GEOMETRY_LOCK
            .self::figureClause($figure).' '.self::SAFETY;
    }
}
