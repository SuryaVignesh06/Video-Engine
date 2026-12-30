import React from 'react';
import { Composition } from 'remotion';
import type { AnyZodObject } from 'remotion';
import { DepthText, DepthTextSchema, depthTextDefaults, DEPTH_TEXT_SECONDS } from './DepthText';
import { FounderStory, FounderStorySchema, founderStoryDefaults, FOUNDER_STORY_SECONDS } from './FounderStory';
import { PodcastGlow, PodcastGlowSchema, podcastGlowDefaults, PODCAST_GLOW_SECONDS } from './PodcastGlow';
import { ChatPop, ChatPopSchema, chatPopDefaults, CHAT_POP_SECONDS } from './ChatPop';
import { DarkFunnel, DarkFunnelSchema, darkFunnelDefaults, DARK_FUNNEL_SECONDS } from './DarkFunnel';
import { CrimsonPaper, CrimsonPaperSchema, crimsonPaperDefaults, CRIMSON_PAPER_SECONDS } from './CrimsonPaper';
import { MoneyCard, MoneyCardSchema, moneyCardDefaults, MONEY_CARD_SECONDS } from './MoneyCard';
import { PurpleClimb, PurpleClimbSchema, purpleClimbDefaults, PURPLE_CLIMB_SECONDS } from './PurpleClimb';
import { VersusGauge, VersusGaugeSchema, versusGaugeDefaults, VERSUS_GAUGE_SECONDS } from './VersusGauge';
import { BigNumber, BigNumberSchema, bigNumberDefaults, BIG_NUMBER_SECONDS } from './BigNumber';
import { OfferBlue, OfferBlueSchema, offerBlueDefaults, OFFER_BLUE_SECONDS } from './OfferBlue';
import { GlassLaunch, GlassLaunchSchema, glassLaunchDefaults } from './GlassLaunch';
import { CutoutPop, CutoutPopSchema, cutoutPopDefaults } from './CutoutPop';
import { PixelStory, PixelStorySchema, pixelStoryDefaults } from './PixelStory';
import { SpeakerLaunch, SpeakerLaunchSchema, speakerLaunchDefaults } from './SpeakerLaunch';
import { CursorCanvas, CursorCanvasSchema, cursorCanvasDefaults } from './CursorCanvas';
import { Boardroom, BoardroomSchema, boardroomDefaults } from './Boardroom';
import { DarkKeynote, DarkKeynoteSchema, darkKeynoteDefaults } from './DarkKeynote';
import { BlueprintFlow, BlueprintFlowSchema, blueprintFlowDefaults } from './BlueprintFlow';
import { mixable } from './mix';
import { filmFrames } from '../motion-kit/film';
import { OrbitSystem, OrbitSystemSchema, orbitSystemDefaults, ORBIT_SYSTEM_SECONDS } from './OrbitSystem';

const FPS = 30;
export const KIT_TEMPLATES = [
  { id: 'TemplateDepthText', c: DepthText, s: DepthTextSchema, d: depthTextDefaults, sec: DEPTH_TEXT_SECONDS },
  { id: 'TemplateFounderStory', c: FounderStory, s: FounderStorySchema, d: founderStoryDefaults, sec: FOUNDER_STORY_SECONDS },
  { id: 'TemplatePodcastGlow', c: PodcastGlow, s: PodcastGlowSchema, d: podcastGlowDefaults, sec: PODCAST_GLOW_SECONDS },
  { id: 'TemplateChatPop', c: ChatPop, s: ChatPopSchema, d: chatPopDefaults, sec: CHAT_POP_SECONDS },
  { id: 'TemplateDarkFunnel', c: DarkFunnel, s: DarkFunnelSchema, d: darkFunnelDefaults, sec: DARK_FUNNEL_SECONDS },
  { id: 'TemplateCrimsonPaper', c: CrimsonPaper, s: CrimsonPaperSchema, d: crimsonPaperDefaults, sec: CRIMSON_PAPER_SECONDS },
  { id: 'TemplateMoneyCard', c: MoneyCard, s: MoneyCardSchema, d: moneyCardDefaults, sec: MONEY_CARD_SECONDS },
  { id: 'TemplatePurpleClimb', c: PurpleClimb, s: PurpleClimbSchema, d: purpleClimbDefaults, sec: PURPLE_CLIMB_SECONDS },
  { id: 'TemplateVersusGauge', c: VersusGauge, s: VersusGaugeSchema, d: versusGaugeDefaults, sec: VERSUS_GAUGE_SECONDS },
  { id: 'TemplateBigNumber', c: BigNumber, s: BigNumberSchema, d: bigNumberDefaults, sec: BIG_NUMBER_SECONDS },
  { id: 'TemplateOfferBlue', c: OfferBlue, s: OfferBlueSchema, d: offerBlueDefaults, sec: OFFER_BLUE_SECONDS },
  { id: 'TemplateOrbitSystem', c: OrbitSystem, s: OrbitSystemSchema, d: orbitSystemDefaults, sec: ORBIT_SYSTEM_SECONDS },
];

/** Scene-list films: length follows the scenes, and each has a wide and a reel (9:16) version. */
export const FILM_TEMPLATES = [
  { id: 'TemplateSpeakerLaunch', c: SpeakerLaunch, s: SpeakerLaunchSchema, d: speakerLaunchDefaults },
  { id: 'TemplateCursorCanvas', c: CursorCanvas, s: CursorCanvasSchema, d: cursorCanvasDefaults },
  { id: 'TemplateBoardroom', c: Boardroom, s: BoardroomSchema, d: boardroomDefaults },
  { id: 'TemplateDarkKeynote', c: DarkKeynote, s: DarkKeynoteSchema, d: darkKeynoteDefaults },
  { id: 'TemplateBlueprintFlow', c: BlueprintFlow, s: BlueprintFlowSchema, d: blueprintFlowDefaults },
  { id: 'TemplateGlassLaunch', c: GlassLaunch, s: GlassLaunchSchema, d: glassLaunchDefaults },
  { id: 'TemplateCutoutPop', c: CutoutPop, s: CutoutPopSchema, d: cutoutPopDefaults },
  { id: 'TemplatePixelStory', c: PixelStory, s: PixelStorySchema, d: pixelStoryDefaults },
];

/** 16:9, 1920x1080 @ 30fps. Render with `--scale=2` for 4K. */
export const KitTemplateCompositions: React.FC = () => (
  <>
    {FILM_TEMPLATES.flatMap((k) =>
      [false, true].map((reel) => (
        <Composition
          key={k.id + reel}
          id={k.id + (reel ? 'Reel' : '')}
          component={mixable(k.c as unknown as React.FC<Record<string, unknown>>)}
          schema={k.s as unknown as AnyZodObject}
          defaultProps={k.d as unknown as Record<string, unknown>}
          calculateMetadata={({ props }) => { const q = props as unknown as { scenes: Array<{ sec: number }>; frame?: number[] }; return { durationInFrames: filmFrames(q.scenes), ...(q.frame?.length === 2 ? { width: q.frame[0], height: q.frame[1] } : {}) }; }}
          durationInFrames={filmFrames(k.d.scenes)}
          fps={FPS}
          width={reel ? 1080 : 1920}
          height={reel ? 1920 : 1080}
        />
      )),
    )}
    {KIT_TEMPLATES.map((k) => (
      <Composition
        key={k.id}
        id={k.id}
        component={k.c as unknown as React.FC<Record<string, unknown>>}
        schema={k.s as unknown as AnyZodObject}
        defaultProps={k.d as unknown as Record<string, unknown>}
        durationInFrames={Math.round(k.sec * FPS)}
        fps={FPS}
        width={1920}
        height={1080}
      />
    ))}
  </>
);
