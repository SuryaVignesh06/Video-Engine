import React from 'react';
import './index.css';
import { Composition } from 'remotion';
import { z } from 'zod';
import {
  BeyondOnePropsSchema,
  BeyondOneShowreel,
  DEFAULT_BEYOND_ONE_TIMINGS,
} from './compositions/BeyondOneShowreel';
import {
  BeyondOneV2PropsSchema,
  BeyondOneVerticalReel,
  DEFAULT_V2_TIMINGS,
} from './compositions/BeyondOneVerticalReel';
import { BeyondOneCollageReel } from './compositions/BeyondOneCollageReel';
import { MaheshBehindLayer, MaheshFrontLayer } from './compositions/MaheshDayOneFilm';
import { MaheshV2Behind4K, MaheshV2Front4K } from './compositions/MaheshDayOneV2';
import { HYBRID_FPS, HYBRID_H, HYBRID_TOTAL_FRAMES, HYBRID_W, MaheshHybridBehind, MaheshHybridFront } from './compositions/MaheshDayOneHybrid';
import { MAHESH_FPS, MAHESH_HEIGHT, MAHESH_TOTAL_FRAMES, MAHESH_WIDTH } from './compositions/maheshTimeline';
import { CinematicShowcase } from './compositions/CinematicShowcase';
import {
  AppleEcosystemUI,
  AppleEcosystemUIPropsSchema,
  type AppleEcosystemUIProps,
} from './templates/AppleEcosystemUI';
import {
  CreatorTalkingHeadHUD,
  CreatorTalkingHeadHUDPropsSchema,
  type CreatorTalkingHeadHUDProps,
} from './templates/CreatorTalkingHeadHUD';
import {
  FounderPaperCutout,
  FounderPaperCutoutPropsSchema,
  type FounderPaperCutoutProps,
} from './templates/FounderPaperCutout';
import {
  MonochromeGrowthEditorial,
  MonochromeGrowthEditorialPropsSchema,
  type MonochromeGrowthEditorialProps,
} from './templates/MonochromeGrowthEditorial';
import {
  DiwaliMovieStory,
  DiwaliMovieStoryPropsSchema,
  type DiwaliMovieStoryProps,
} from './compositions/DiwaliMovieStory';
import {
  CinematicTalkingHead,
  CinematicTalkingHeadPropsSchema,
  type CinematicTalkingHeadProps,
} from './compositions/CinematicTalkingHead';
import { KitTemplateCompositions } from './templates/registry';
import { EngineShowcase } from './compositions/EngineShowcase';
import { TalkingHeadTemplate } from './compositions/TalkingHeadTemplate';
import {
  BeatSheetSchema,
  ShowcasePropsSchema,
  type BeatSheet,
  type ShowcaseProps,
} from './schemas/projectSchema';

const DEFAULT_BEAT_SHEET: BeatSheet = {
  projectTitle: 'Example Talking Head Edit',
  archetype: 'editorial_aura',
  fps: 60,
  width: 1920,
  height: 1080,
  totalDurationSec: 9.0,
  aRollPath: null,
  mattePath: null,
  beats: [
    {
      id: 'beat_001',
      startSec: 0,
      endSec: 3,
      aRollState: 'full',
      zoomScale: 1.0,
      behindSubjectTitle: 'DEPTH LAYER',
      behindSubjectSubtitle: '[01] OPENING HOOK',
      foregroundUi: 'caption_focus',
      captionText: 'Every frame uses real 3-layer Z-space compositing.',
      transition: 'cut',
      sfx: [{ name: 'sub_impact', timeSec: 0, gainDb: -14 }],
    },
    {
      id: 'beat_002',
      startSec: 3,
      endSec: 6,
      aRollState: 'punch_in',
      zoomScale: 1.15,
      behindSubjectTitle: null,
      behindSubjectSubtitle: null,
      foregroundUi: 'glass_stat',
      metricLabel: 'RENDER SPEED',
      metricValue: '60 FPS',
      captionText: 'Non-linear spring physics with 3-second visual resets.',
      transition: 'macro_zoom',
      sfx: [{ name: 'ui_pop', timeSec: 3.05, gainDb: -15 }],
    },
    {
      id: 'beat_003',
      startSec: 6,
      endSec: 9,
      aRollState: 'full',
      zoomScale: 1.04,
      behindSubjectTitle: 'STUDIO GRADE',
      behindSubjectSubtitle: '[03] MASTER PASS',
      foregroundUi: 'waveform',
      captionText: 'Unified 3D LUT, 35mm grain, and -14 LUFS mastering.',
      transition: 'whip_pan',
      sfx: [{ name: 'whip_pan', timeSec: 6.0, gainDb: -15 }],
    },
  ],
};

const TalkingHeadPropsSchema = z.object({
  beatSheet: BeatSheetSchema,
});

const ShowcaseHorizontal: React.FC<ShowcaseProps> = (props) => <EngineShowcase {...props} vertical={false} />;
const ShowcaseVertical: React.FC<ShowcaseProps> = (props) => <EngineShowcase {...props} vertical />;
const TalkingHeadHorizontal: React.FC<{ beatSheet: BeatSheet }> = ({ beatSheet }) => (
  <TalkingHeadTemplate beatSheet={beatSheet} isVertical={false} />
);
const TalkingHeadVertical: React.FC<{ beatSheet: BeatSheet }> = ({ beatSheet }) => (
  <TalkingHeadTemplate beatSheet={beatSheet} isVertical />
);

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <KitTemplateCompositions />

      <Composition
        id="TemplateFounderPaperCutout"
        component={FounderPaperCutout}
        durationInFrames={300}
        fps={30}
        width={1080}
        height={1920}
        schema={FounderPaperCutoutPropsSchema}
        defaultProps={{
          kickerTop: 'Most people think',
          hookScript: 'great ideas',
          activeStep: 2,
          stepTitle: 'Market Edge',
          stepLead: 'is',
          cardTag: 'FOUNDER ESSAY · 01',
          cardCaption: 'You see possibilities',
          questionPrompt: 'Which Edge do I have?',
          previewBeat: 'hero_collage',
        } as FounderPaperCutoutProps}
      />

      <Composition
        id="TemplateMonochromeGrowth"
        component={MonochromeGrowthEditorial}
        durationInFrames={300}
        fps={30}
        width={1080}
        height={1920}
        schema={MonochromeGrowthEditorialPropsSchema}
        defaultProps={{
          brandName: 'BEYOND ONE',
          leadLine: 'Most Growth Problems',
          heroHeadline: 'Don’t live there.',
          pillars: ['Demand Clarity', 'Conversion Systems', 'Customer Ownership'],
          endTagline: 'Systems-First Growth Agency',
          footerUrl: 'www.beyondone.studio',
          invertEndCard: false,
        } as MonochromeGrowthEditorialProps}
      />

      <Composition
        id="TemplateAppleEcosystemUI"
        component={AppleEcosystemUI}
        durationInFrames={300}
        fps={30}
        width={1080}
        height={1920}
        schema={AppleEcosystemUIPropsSchema}
        defaultProps={{
          searchQuery: 'What is ecosystem?',
          chipTitle: 'M4',
          statLeft: '40%',
          statRight: '24GB',
          bentoBadge: 'ProRes · Active Cooling',
          statementLeft: 'Almost',
          statementRight: 'Addictive.',
          brandName: 'ECOSYSTEM',
        } as AppleEcosystemUIProps}
      />

      <Composition
        id="TemplateCreatorTalkingHeadHUD"
        component={CreatorTalkingHeadHUD}
        durationInFrames={300}
        fps={30}
        width={1080}
        height={1920}
        schema={CreatorTalkingHeadHUDPropsSchema}
        defaultProps={{
          kickerText: 'THE REASON IS HIDDEN IN',
          yellowHook: 'PLAIN SIGHT',
          captionWord: 'COVERS',
          ctaKeyword: "COMMENT 'TEMPLATE'",
          thumbnails: ['HOOK 01', 'EDIT 02', 'VIRAL 03'],
          showBlueprintGrid: false,
        } as CreatorTalkingHeadHUDProps}
      />

      <Composition
        id="BeyondOneCollageReel"
        component={BeyondOneCollageReel}
        durationInFrames={2316}
        fps={60}
        width={1080}
        height={1920}
      />

      <Composition
        id="MaheshBehindLayer"
        component={MaheshBehindLayer}
        durationInFrames={MAHESH_TOTAL_FRAMES}
        fps={MAHESH_FPS}
        width={MAHESH_WIDTH}
        height={MAHESH_HEIGHT}
      />

      <Composition
        id="MaheshFrontLayer"
        component={MaheshFrontLayer}
        durationInFrames={MAHESH_TOTAL_FRAMES}
        fps={MAHESH_FPS}
        width={MAHESH_WIDTH}
        height={MAHESH_HEIGHT}
      />

      <Composition
        id="MaheshV2Behind4K"
        component={MaheshV2Behind4K}
        durationInFrames={MAHESH_TOTAL_FRAMES}
        fps={MAHESH_FPS}
        width={MAHESH_WIDTH}
        height={MAHESH_HEIGHT}
      />

      <Composition
        id="MaheshV2Front4K"
        component={MaheshV2Front4K}
        durationInFrames={MAHESH_TOTAL_FRAMES}
        fps={MAHESH_FPS}
        width={MAHESH_WIDTH}
        height={MAHESH_HEIGHT}
      />

      <Composition
        id="MaheshHybridBehind"
        component={MaheshHybridBehind}
        durationInFrames={HYBRID_TOTAL_FRAMES}
        fps={HYBRID_FPS}
        width={HYBRID_W}
        height={HYBRID_H}
      />

      <Composition
        id="MaheshHybridFront"
        component={MaheshHybridFront}
        durationInFrames={HYBRID_TOTAL_FRAMES}
        fps={HYBRID_FPS}
        width={HYBRID_W}
        height={HYBRID_H}
      />

      <Composition
        id="DiwaliMovieStory"
        component={DiwaliMovieStory}
        durationInFrames={2400}
        fps={30}
        width={1920}
        height={1080}
        schema={DiwaliMovieStoryPropsSchema}
        defaultProps={{
          bgVideoFile: 'edit2_diwali/aroll_bg_bokeh.mp4',
          fgVideoFile: 'edit2_diwali/aroll_fg.webm',
          totalDurationSec: 80,
          beats: [
            {
              id: 'beat_01',
              startSec: 0,
              endSec: 3,
              durationSec: 3,
              zoomScale: 1.0,
              captionTenglish: 'I am so happy today!',
              captionEnglish: 'I am so happy today!',
              mgType: 'opening_hook',
            },
          ],
        } as DiwaliMovieStoryProps}
        calculateMetadata={({ props }) => ({
          durationInFrames: Math.max(30, Math.round(props.totalDurationSec * 30)),
          fps: 30,
          width: 1920,
          height: 1080,
        })}
      />

      <Composition
        id="CinematicTalkingHead"
        component={CinematicTalkingHead}
        durationInFrames={1350}
        fps={30}
        width={1920}
        height={1080}
        schema={CinematicTalkingHeadPropsSchema}
        defaultProps={{
          videoFile: 'user_20261105/aroll_cinematic.mp4',
          totalDurationSec: 45,
          chapterTag: 'COLLEGE CHRONICLES · VOL. 01',
          chapterTitle: 'EXAM SEASON',
          beats: [
            {
              id: 'beat_01',
              startSec: 0,
              endSec: 4,
              durationSec: 4,
              zoomScale: 1.0,
              captionTenglish: 'Exams start ayyayi.',
              captionEnglish: 'Exams have started.',
            },
          ],
        } as CinematicTalkingHeadProps}
        calculateMetadata={({ props }) => ({
          durationInFrames: Math.max(30, Math.round(props.totalDurationSec * 30)),
          fps: 30,
          width: 1920,
          height: 1080,
        })}
      />

      <Composition
        id="CinematicShowcase"
        component={CinematicShowcase}
        durationInFrames={720}
        fps={60}
        width={1920}
        height={1080}
      />

      <Composition
        id="BeyondOneVerticalReel"
        component={BeyondOneVerticalReel}
        durationInFrames={DEFAULT_V2_TIMINGS.s12End}
        fps={60}
        width={1080}
        height={1920}
        schema={BeyondOneV2PropsSchema}
        defaultProps={{ timings: DEFAULT_V2_TIMINGS }}
        calculateMetadata={({ props }) => ({
          durationInFrames: Math.max(60, Math.round(props.timings.s12End)),
          fps: 60,
          width: 1080,
          height: 1920,
        })}
      />

      <Composition
        id="BeyondOneShowreel"
        component={BeyondOneShowreel}
        durationInFrames={DEFAULT_BEYOND_ONE_TIMINGS.s10End}
        fps={60}
        width={1920}
        height={1080}
        schema={BeyondOnePropsSchema}
        defaultProps={{ timings: DEFAULT_BEYOND_ONE_TIMINGS }}
        calculateMetadata={({ props }) => ({
          durationInFrames: Math.max(60, Math.round(props.timings.s10End)),
          fps: 60,
          width: 1920,
          height: 1080,
        })}
      />

      <Composition
        id="EngineShowcase"
        component={ShowcaseHorizontal}
        durationInFrames={720}
        fps={60}
        width={1920}
        height={1080}
        schema={ShowcasePropsSchema}
        defaultProps={{
          brandName: 'ANTIGRAVITY',
          metricStart: 94536,
          metricEnd: 813254,
        }}
      />

      <Composition
        id="EngineShowcaseVertical"
        component={ShowcaseVertical}
        durationInFrames={720}
        fps={60}
        width={1080}
        height={1920}
        schema={ShowcasePropsSchema}
        defaultProps={{
          brandName: 'ANTIGRAVITY',
          metricStart: 94536,
          metricEnd: 813254,
        }}
      />

      <Composition
        id="TalkingHead16x9"
        component={TalkingHeadHorizontal}
        durationInFrames={540}
        fps={60}
        width={1920}
        height={1080}
        schema={TalkingHeadPropsSchema}
        defaultProps={{ beatSheet: DEFAULT_BEAT_SHEET }}
        calculateMetadata={({ props }) => ({
          durationInFrames: Math.max(60, Math.round(props.beatSheet.totalDurationSec * props.beatSheet.fps)),
          fps: props.beatSheet.fps,
          width: 1920,
          height: 1080,
        })}
      />

      <Composition
        id="TalkingHead9x16"
        component={TalkingHeadVertical}
        durationInFrames={540}
        fps={60}
        width={1080}
        height={1920}
        schema={TalkingHeadPropsSchema}
        defaultProps={{ beatSheet: { ...DEFAULT_BEAT_SHEET, width: 1080, height: 1920 } }}
        calculateMetadata={({ props }) => ({
          durationInFrames: Math.max(60, Math.round(props.beatSheet.totalDurationSec * props.beatSheet.fps)),
          fps: props.beatSheet.fps,
          width: 1080,
          height: 1920,
        })}
      />
    </>
  );
};
