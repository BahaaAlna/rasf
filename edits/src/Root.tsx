import { Composition, Still } from 'remotion';
import { Promo } from './Promo';
import { FPS, total } from './timeline';
import { NewClearReel, reelLength } from './newclear/Reel';
import { CarouselSlide } from './carousel/Carousel';
import { REEL, SLIDE } from './carousel/road';
import { AbuSamiReel, reelLength as abuSamiLength } from './abusami/Reel';
import { AbuSamiSiteReel, siteReelLength as abuSamiSiteLength } from './abusami/SiteReel';
import { AbuSamiStory } from './abusami/Stories';
import { AbuSamiSiteStory } from './abusami/SiteStories';

// Upright, for Reels, Stories and TikTok; wide for YouTube, LinkedIn and the site.
const upright = { width: 1080, height: 1920, fps: FPS, durationInFrames: total };
const wide = { width: 1920, height: 1080, fps: FPS, durationInFrames: total };

export const Root = () => (
  <>
    <Composition id="PhoneAr" component={Promo} {...upright} defaultProps={{ locale: 'ar' as const, device: 'phone' as const }} />
    <Composition id="PhoneEn" component={Promo} {...upright} defaultProps={{ locale: 'en' as const, device: 'phone' as const }} />
    <Composition id="IphoneAr" component={Promo} {...upright} defaultProps={{ locale: 'ar' as const, device: 'iphone' as const }} />
    <Composition id="IphoneEn" component={Promo} {...upright} defaultProps={{ locale: 'en' as const, device: 'iphone' as const }} />
    <Composition id="MacAr" component={Promo} {...wide} defaultProps={{ locale: 'ar' as const, device: 'mac' as const }} />
    <Composition id="MacEn" component={Promo} {...wide} defaultProps={{ locale: 'en' as const, device: 'mac' as const }} />
    <Composition id="MacReelAr" component={Promo} {...upright} defaultProps={{ locale: 'ar' as const, device: 'mac' as const }} />
    <Composition id="MacReelEn" component={Promo} {...upright} defaultProps={{ locale: 'en' as const, device: 'mac' as const }} />
    {/* Work reels: one project's identity in motion. */}
    <Composition id="NewClearAr" component={NewClearReel} {...upright} durationInFrames={reelLength} defaultProps={{ locale: 'ar' as const }} />
    <Composition id="NewClearEn" component={NewClearReel} {...upright} durationInFrames={reelLength} defaultProps={{ locale: 'en' as const }} />
    {/* Abu Sami and the paper menu: a story reel for cafés and restaurants. */}
    <Composition id="AbuSamiAr" component={AbuSamiReel} {...upright} durationInFrames={abuSamiLength} />
    {/* Abu Sami and his cousin's $50 website: Episode 2 story reel. */}
    <Composition id="AbuSamiSiteAr" component={AbuSamiSiteReel} {...upright} durationInFrames={abuSamiSiteLength} />
    {/* Abu Sami's Instagram Stories after the reel, one still each (npm run stories). */}
    <Still id="AbuSamiStory" component={AbuSamiStory} width={1080} height={1920} defaultProps={{ n: 1 }} />
    {/* Episode 2 Instagram Stories after the home reel (node scripts/site-stories.mjs). */}
    <Still id="AbuSamiSiteStory" component={AbuSamiSiteStory} width={1080} height={1920} defaultProps={{ n: 1 }} />
    {/* Instagram carousels, one still per slide of a deck in carousel/decks.ts (npm run carousel). */}
    <Still id="CarouselReel" component={CarouselSlide} {...REEL} defaultProps={{ deck: 'about', slide: 1 }} />
    <Still id="CarouselPost" component={CarouselSlide} {...SLIDE} defaultProps={{ deck: 'about', slide: 1 }} />
  </>
);
