
import React, { useLayoutEffect, useMemo, useRef } from 'react';
import { RecapData, ThemeId } from '../types';
import { fitSlides } from '../utils/fitSlides';
import { chunkList, paginateTimeline, paginateSwot, slideNumber, shortenForSlide } from '../utils/paginate';

interface Props {
  data: RecapData;
  themeId: ThemeId;
  /** Render only the first N slides (theme picker thumbnails). */
  maxSlides?: number;
  /** No outer padding/large gaps (used inside previews). */
  compact?: boolean;
  /** Set false when <InstagramThemeStyles /> is already on the page. */
  withStyles?: boolean;
}

const CURRENT_YEAR = new Date().getFullYear();
const SHORT_YEAR = CURRENT_YEAR.toString().slice(-2);

// --- CSS STYLES ---
const THEME_STYLES = `
/* GLOBAL RESET FOR THEMES */
.ig-theme-container { font-size: 16px; line-height: 1.5; color: #fff; }
.ig-theme-container * { box-sizing: border-box; }
/* Keep AI text inside the fixed 380x650 slide (auto-fit shrinks it; this is the safety net) */
.ig-theme-container .slide { overflow: hidden; }
/* Single-line ellipsis would hide AI text; let it wrap instead (auto-fit sizes it). */
.ig-theme-container .slide .truncate { white-space: normal; text-overflow: clip; }
/* Last resort, applied by fitSlides only when shrinking alone can't fit a long word. */
.ig-theme-container .slide.fit-wrap, .ig-theme-container .slide.fit-wrap * { overflow-wrap: anywhere; }
.carousel-container { display: flex; gap: 40px; padding: 40px 20px; min-width: min-content; }

/* UTILS */
.stat-bar-bg { width: 100%; height: 8px; background: rgba(255,255,255,0.2); border-radius: 4px; overflow: hidden; }
.stat-bar-fill { height: 100%; transition: width 1s ease-out; }

/* === THEME: HARRY POTTER === */
.theme-harrypotter .slide { 
    background: radial-gradient(rgba(120,80,20,0.10) 1px, transparent 1.3px) 0 0 / 7px 7px, radial-gradient(rgba(120,80,20,0.07) 1px, transparent 1.3px) 3px 4px / 11px 11px, #f8e7be;
    color: #2c1810; 
    font-family: 'Cinzel', serif; 
    border: 4px double #740001; 
    outline: 2px solid #d3a625;
    outline-offset: -6px;
    position: relative;
    box-shadow: 0 10px 30px rgba(0,0,0,0.5);
}
.theme-harrypotter .header {
    border-bottom: 2px solid #740001;
    margin-bottom: 15px;
    text-align: center;
    padding-bottom: 10px;
    position: relative;
}
.theme-harrypotter .header::after {
    content: '⚡';
    position: absolute;
    bottom: -14px;
    left: 50%;
    transform: translateX(-50%);
    background: #f8e7be;
    padding: 0 10px;
    color: #d3a625;
}
.theme-harrypotter .year-tag {
    font-family: 'Cinzel Decorative', cursive;
    font-size: 1.2rem;
    color: #740001;
    letter-spacing: 2px;
}
.theme-harrypotter .item {
    background: rgba(255,255,255,0.4);
    border-left: 3px solid #740001;
    padding: 10px;
    margin-bottom: 8px;
    display: flex;
    align-items: center;
    gap: 10px;
    font-weight: bold;
}
.theme-harrypotter .stat-bar-bg {
    background: #2c1810;
}
.theme-harrypotter .stat-bar-fill {
    background: linear-gradient(90deg, #740001, #d3a625);
}
.theme-harrypotter .house-crest {
    position: absolute;
    top: 10px;
    right: 10px;
    width: 40px;
    height: 40px;
    opacity: 0.8;
}

/* === THEME: SOLO LEVELING / HUNTER === */
.theme-sololeveling .slide, .theme-hunter .slide { background: rgba(11,12,21,0.95); border: 2px solid #00a8ff; color: #fff; font-family: 'Exo 2', sans-serif; position: relative; overflow: hidden; box-shadow: 0 0 20px rgba(0, 168, 255, 0.2); }
.theme-sololeveling .slide::before, .theme-hunter .slide::before { content: ''; position: absolute; top: 0; left: 0; right: 0; height: 4px; background: #00a8ff; box-shadow: 0 0 10px #00a8ff; }
.theme-sololeveling .header, .theme-hunter .header { border-bottom: 1px solid rgba(0,168,255,0.2); margin-bottom: 20px; padding-bottom: 10px; display: flex; justify-content: space-between; align-items: center; }
.theme-sololeveling .year-tag, .theme-hunter .year-tag { font-family: 'Orbitron'; font-size: 0.7rem; color: #00a8ff; letter-spacing: 1px; text-transform: uppercase; }
.theme-sololeveling .month-title, .theme-hunter .month-title { font-family: 'Orbitron'; font-size: 2.2rem; text-shadow: 0 0 10px #00a8ff; color: #fff; margin-bottom: 5px; line-height: 1; }
.theme-sololeveling .subtitle, .theme-hunter .subtitle { font-size: 0.9rem; color: #aaa; text-transform: uppercase; letter-spacing: 2px; }
.theme-sololeveling .item, .theme-hunter .item { border-left: 2px solid rgba(0,168,255,0.3); color: #ddd; background: rgba(0, 168, 255, 0.05); padding: 8px 10px; margin-bottom: 8px; display: flex; gap: 10px; align-items: center; }
.theme-sololeveling .stat-bar-fill, .theme-hunter .stat-bar-fill { background: #00a8ff; box-shadow: 0 0 10px #00a8ff; }
.theme-sololeveling .comparison-box, .theme-hunter .comparison-box { background: rgba(0,168,255,0.05); border: 1px solid #00a8ff; padding: 15px; margin-bottom: 10px; }
.theme-sololeveling .alert-box, .theme-hunter .alert-box { border: 1px solid #00a8ff; background: rgba(0, 168, 255, 0.1); padding: 15px; font-family: 'Orbitron'; color: #00a8ff; text-align: center; margin-top: 20px; }
.theme-sololeveling .slide.cover .big-title, .theme-hunter .slide.cover .big-title { font-family: 'Orbitron'; text-shadow: 0 0 20px #00a8ff; font-size: 3.5rem; color: #fff; line-height: 1; }

/* === THEME: ONE PIECE === */
.theme-onepiece .slide { background: #f4e4bc; border: 15px solid transparent; border-image: url("data:image/svg+xml,%3Csvg width='30' height='30' viewBox='0 0 30 30' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M0 0h30v30H0z' fill='%235d4037'/%3E%3Cpath d='M2 2h26v26H2z' fill='%23f4e4bc'/%3E%3C/svg%3E") 30 stretch; font-family: 'Roboto Slab', serif; color: #2c1810; position: relative; }
.theme-onepiece .header { text-align: center; border-bottom: 3px solid #2c1810; margin-bottom: 15px; padding-bottom: 10px; }
.theme-onepiece .year-tag { font-family: 'Rye'; font-size: 1.5rem; color: #5d4037; line-height: 1; display: block; }
.theme-onepiece .item { border-bottom: 1px dashed #5d4037; padding: 8px; display: flex; gap: 10px; align-items: center; font-weight: 700; color: #2c1810; }
.theme-onepiece .wanted-big { font-family: 'Rye'; font-size: 4rem; color: #5d4037; line-height: 0.9; margin-bottom: 10px; }
.theme-onepiece .bounty-val { font-family: 'Rye'; font-size: 1.5rem; color: #2c1810; margin-top: 10px; }
.theme-onepiece .stat-bar-bg { background: #e8dcc8; border: 1px solid #5d4037; }
.theme-onepiece .stat-bar-fill { background: #8b0000; }

/* === THEME: FRIENDS === */
.theme-friends .slide { 
    background: #f5f0e1; 
    border: 8px solid #4a2c2a; 
    color: #333; 
    font-family: 'Poppins', sans-serif; 
    position: relative; 
    border-radius: 5px; 
}
.theme-friends .header { 
    text-align: center; 
    margin-bottom: 15px; 
    position: relative;
    z-index: 10;
}
.theme-friends .friends-title { 
    font-family: 'Gloria Hallelujah', cursive; 
    font-size: 1.6rem; 
    color: #000; 
    letter-spacing: 1px;
}
.theme-friends .friends-dot {
    display: inline-block;
    width: 8px;
    height: 8px;
    border-radius: 50%;
    margin: 0 4px;
}
.theme-friends .dot-red { background-color: #ff4500; }
.theme-friends .dot-blue { background-color: #1e90ff; }
.theme-friends .dot-yellow { background-color: #ffd700; }

.theme-friends .episode { 
    background: #fff; 
    border: 1px solid #ccc;
    box-shadow: 2px 2px 5px rgba(0,0,0,0.1);
    padding: 10px 15px; 
    display: flex; 
    gap: 12px; 
    align-items: center; 
    margin-bottom: 10px; 
    color: #333; 
    transform: rotate(-1deg);
    transition: transform 0.2s;
}
.theme-friends .episode:nth-child(even) {
    transform: rotate(1deg);
}
.theme-friends .episode:hover {
    transform: scale(1.02) rotate(0);
    z-index: 5;
}

.theme-friends .slide.cover { 
    background: #9370DB; /* sitcom door purple */
    text-align: center; 
    color: #fff; 
    display: flex;
    flex-col: column;
    align-items: center;
    justify-content: center;
}
.theme-friends .peephole-frame {
    width: 180px;
    height: 220px;
    border: 12px solid #ffd700;
    border-radius: 50% 50% 45% 45% / 60% 60% 40% 40%;
    position: relative;
    margin: 0 auto 20px;
    box-shadow: 5px 5px 15px rgba(0,0,0,0.3);
    overflow: hidden;
    background: #f5f0e1;
}
.theme-friends .peephole-frame img {
    width: 100%;
    height: 100%;
    object-fit: cover;
}

.theme-friends .stat-bar-bg {
    background: rgba(0,0,0,0.1);
    border-radius: 10px;
    height: 12px;
}
.theme-friends .stat-bar-fill { 
    background: #ffd700; 
    border-radius: 10px;
    background-image: repeating-linear-gradient(45deg, transparent, transparent 10px, rgba(255,255,255,0.3) 10px, rgba(255,255,255,0.3) 20px);
}
.theme-friends .polaroid { 
    background: #fff; 
    padding: 10px 10px 25px 10px; 
    box-shadow: 3px 3px 8px rgba(0,0,0,0.2); 
    transform: rotate(-2deg); 
    margin: 5px 0; 
    text-align: center; 
    font-family: 'Gloria Hallelujah', cursive; 
    font-size: 0.85rem; 
    color: #333; 
}

/* === THEME: SUITS === */
.theme-suits .slide { background: linear-gradient(135deg, #2c2c2c, #1a1a1a); border: 1px solid #c9a227; color: #fff; font-family: 'Montserrat', sans-serif; position: relative; }
.theme-suits .header { text-align: center; border-bottom: 1px solid rgba(201,162,39,0.3); margin-bottom: 15px; padding-bottom: 15px; }
.theme-suits .suits-title { font-family: 'Playfair Display'; font-size: 1.8rem; letter-spacing: 3px; text-transform: uppercase; color: #fff; }
.theme-suits .item { background: rgba(255,255,255,0.03); border-left: 3px solid #c9a227; color: #ccc; padding: 10px 15px; display: flex; gap: 12px; align-items: center; margin-bottom: 10px; }
.theme-suits .stat-bar-fill { background: linear-gradient(90deg, #c9a227, #e8c547); }
.theme-suits .slide.cover .big-title { font-family: 'Playfair Display'; font-size: 4rem; font-weight: 900; letter-spacing: 10px; text-transform: uppercase; color: #fff; }

/* === THEME: NEO BRUTALISM === */
.theme-neobrutalism .slide { 
    background: #fff; 
    border: 4px solid #000; 
    box-shadow: 8px 8px 0 #000; 
    color: #000; 
    font-family: 'Space Mono', monospace; 
    position: relative; 
}
.theme-neobrutalism .header-bar { 
    background: #000; 
    color: #fff; 
    padding: 15px; 
    display: flex; 
    justify-content: space-between; 
    border-bottom: 4px solid #000; 
    margin: -25px -25px 20px -25px; 
    font-weight: bold;
    text-transform: uppercase;
}
.theme-neobrutalism .year-tag { 
    background: #ccff00;
    color: #000;
    padding: 2px 8px;
    border: 2px solid #000;
    box-shadow: 2px 2px 0 #000;
}
.theme-neobrutalism .month-title { 
    font-family: 'Archivo Black', sans-serif; 
    font-size: 2.5rem; 
    line-height: 0.9; 
    text-transform: uppercase; 
    margin-bottom: 10px;
    background: #ff00ff;
    color: #fff;
    display: inline-block;
    padding: 0 5px;
    border: 3px solid #000;
    box-shadow: 4px 4px 0 #000;
}
.theme-neobrutalism .item { 
    border: 3px solid #000; 
    background: #fff; 
    padding: 10px; 
    display: flex; 
    gap: 12px; 
    align-items: center; 
    margin-bottom: 12px; 
    color: #000; 
    box-shadow: 4px 4px 0 #000;
    transition: transform 0.1s;
}
.theme-neobrutalism .item:hover {
    transform: translate(-2px, -2px);
    box-shadow: 6px 6px 0 #000;
}
.theme-neobrutalism .stat-bar-bg { 
    border: 3px solid #000; 
    background: #fff; 
    height: 20px; 
    border-radius: 0; 
    position: relative;
}
.theme-neobrutalism .stat-bar-fill { 
    background: #00ffff; 
    border-right: 3px solid #000; 
    height: 100%;
}
.theme-neobrutalism .slide.cover { 
    background: #ccff00; 
    text-align: center; 
    background-image: radial-gradient(#000 1px, transparent 1px);
    background-size: 20px 20px;
}
.theme-neobrutalism .sticker { 
    position: absolute; 
    top: 10px; 
    right: 10px; 
    background: #ff00ff; 
    border: 3px solid #000; 
    border-radius: 50%; 
    width: 60px; 
    height: 60px; 
    display: flex; 
    align-items: center; 
    justify-content: center; 
    font-weight: 900; 
    transform: rotate(15deg); 
    box-shadow: 4px 4px 0px #000; 
    z-index: 10; 
    color: #fff; 
    font-size: 1.2rem;
}

/* === THEME: NARUTO === */
.theme-naruto .slide { 
    background: radial-gradient(rgba(120,80,20,0.10) 1px, transparent 1.3px) 0 0 / 7px 7px, radial-gradient(rgba(120,80,20,0.07) 1px, transparent 1.3px) 3px 4px / 11px 11px padding-box, linear-gradient(#f4e4bc, #f4e4bc) padding-box, repeating-linear-gradient(45deg, #1a1a1a 0 10px, #ff6600 10px 20px) border-box;
    border: 8px solid transparent;
    font-family: 'Kosugi Maru', sans-serif; 
    position: relative; 
    overflow: hidden; 
    color: #1a1a1a; 
}
.theme-naruto .header { 
    border-bottom: 3px solid #1a1a1a; 
    margin-bottom: 20px; 
    padding-bottom: 10px; 
    display: flex; 
    justify-content: space-between; 
    align-items: center;
}
.theme-naruto .year-tag { 
    font-family: 'Shojumaru'; 
    color: #fff; 
    background: #1a1a1a;
    padding: 4px 12px;
    font-size: 1rem; 
    clip-path: polygon(10% 0, 100% 0, 90% 100%, 0% 100%);
}
.theme-naruto .month-title { 
    font-family: 'Shojumaru'; 
    font-size: 2.5rem; 
    color: #ff6600; 
    text-shadow: 2px 2px 0 #1a1a1a;
    text-transform: uppercase; 
    line-height: 0.9; 
}
.theme-naruto .item { 
    background: rgba(255,255,255,0.6); 
    border-left: 5px solid #ff6600;
    padding: 10px; 
    display: flex; 
    gap: 10px; 
    align-items: center; 
    font-weight: 700; 
    margin-bottom: 10px; 
    color: #1a1a1a; 
    box-shadow: 2px 2px 0 rgba(0,0,0,0.1);
}
.theme-naruto .stat-bar-fill { background: #00bfff; }
.theme-naruto .slide.cover { 
    background: radial-gradient(circle at center, #ff6600 0%, #cc5200 100%); 
    text-align: center; 
}
.theme-naruto .spiral-bg {
    position: absolute;
    top: 50%; left: 50%;
    width: 400px; height: 400px;
    background: repeating-conic-gradient(#ff6600 0 15deg, #cc5200 15deg 30deg);
    border-radius: 50%;
    transform: translate(-50%, -50%);
    opacity: 0.1;
    z-index: 0;
}

/* === THEME: AESTHETIC (Soft/Coquette) === */
.theme-aesthetic .slide { 
    background: #fff0f5; /* Lavender Blush */
    background-image: radial-gradient(#f8bbd0 1px, transparent 1px);
    background-size: 20px 20px;
    color: #5d4037; 
    font-family: 'Cormorant Garamond', serif; 
    position: relative; 
    overflow: hidden; 
    border: 8px solid #fff;
    box-shadow: 0 10px 30px rgba(255, 182, 193, 0.3);
}
.theme-aesthetic .slide::before {
    content: '';
    position: absolute;
    top: 0; left: 0; right: 0; bottom: 0;
    background: linear-gradient(135deg, rgba(255,255,255,0.4) 0%, rgba(255,255,255,0) 100%);
    pointer-events: none;
    z-index: 0;
}
.theme-aesthetic .header { 
    text-align: center;
    margin-bottom: 20px; 
    position: relative;
    z-index: 1;
}
.theme-aesthetic .month-title { 
    font-family: 'Playfair Display', serif; 
    font-size: 2.5rem; 
    font-style: italic;
    color: #d81b60; 
    text-shadow: 2px 2px 0px rgba(255,255,255,0.8);
    margin-bottom: 5px; 
}
.theme-aesthetic .subtitle {
    font-family: 'Montserrat', sans-serif;
    font-size: 0.7rem;
    letter-spacing: 3px;
    text-transform: uppercase;
    color: #880e4f;
    background: #fff;
    display: inline-block;
    padding: 2px 8px;
    border-radius: 10px;
    box-shadow: 1px 1px 5px rgba(0,0,0,0.05);
}
.theme-aesthetic .item { 
    background: rgba(255,255,255,0.8); 
    border: 1px solid #f8bbd0;
    border-radius: 15px;
    padding: 12px; 
    display: flex; 
    gap: 15px; 
    align-items: center; 
    color: #880e4f; 
    font-weight: 600; 
    font-size: 1.1rem; 
    margin-bottom: 10px;
    box-shadow: 2px 2px 10px rgba(216, 27, 96, 0.05);
}
.theme-aesthetic .stat-bar-bg { 
    background: #fff; 
    border: 1px solid #f48fb1;
    height: 10px; 
    border-radius: 5px;
}
.theme-aesthetic .stat-bar-fill { 
    background: linear-gradient(90deg, #f48fb1, #f06292); 
    border-radius: 5px;
}
.theme-aesthetic .slide.cover { 
    background: #fce4ec; 
    text-align: center; 
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
}
.theme-aesthetic .polaroid-frame {
    background: #fff;
    padding: 15px 15px 50px 15px;
    box-shadow: 0 10px 20px rgba(0,0,0,0.1);
    transform: rotate(-3deg);
    margin-bottom: 30px;
    width: 280px;
    position: relative;
}
.theme-aesthetic .tape {
    width: 100px;
    height: 30px;
    background: rgba(255, 255, 255, 0.6);
    position: absolute;
    top: -15px;
    left: 50%;
    transform: translateX(-50%) rotate(2deg);
    box-shadow: 0 2px 5px rgba(0,0,0,0.1);
    backdrop-filter: blur(2px);
    border-left: 2px dashed rgba(0,0,0,0.1);
    border-right: 2px dashed rgba(0,0,0,0.1);
}
.theme-aesthetic .sticker {
    position: absolute;
    font-size: 2rem;
    filter: drop-shadow(2px 2px 0 rgba(0,0,0,0.1));
    z-index: 10;
}

/* === THEME: JJK === */
.theme-jjk .slide { 
    background: radial-gradient(rgba(255,255,255,0.06) 1px, transparent 1.3px) 0 0 / 6px 6px, radial-gradient(rgba(255,255,255,0.04) 1px, transparent 1.3px) 2px 3px / 9px 9px, #121212; 
    border: 4px solid #333; 
    color: #e0e0e0; 
    font-family: 'JetBrains Mono', monospace; 
    position: relative; 
    overflow: hidden; 
}
.theme-jjk .slide::before { 
    content: ''; 
    position: absolute; 
    inset: 0; 
    background: radial-gradient(circle at 50% 50%, rgba(138, 43, 226, 0.1), transparent 70%); 
    pointer-events: none; 
    z-index: 0;
}
.theme-jjk .header { 
    border-bottom: 2px solid #8a2be2; 
    margin-bottom: 20px; 
    padding-bottom: 10px; 
    display: flex; 
    justify-content: space-between; 
    position: relative;
    z-index: 1;
}
.theme-jjk .year-tag {
    background: #8a2be2;
    color: #fff;
    padding: 2px 8px;
    font-weight: bold;
    font-size: 0.8rem;
}
.theme-jjk .item { 
    background: rgba(255,255,255,0.05); 
    border-left: 3px solid #8a2be2; 
    padding: 10px; 
    display: flex; 
    gap: 12px; 
    align-items: center; 
    margin-bottom: 10px; 
    border: 1px solid rgba(255,255,255,0.1);
}
.theme-jjk .stat-bar-fill { background: #8a2be2; box-shadow: 0 0 10px #8a2be2; }
.theme-jjk .slide.cover { 
    background: #000; 
    text-align: center; 
    border-color: #8a2be2; 
}
.theme-jjk .cursed-energy-bg {
    position: absolute;
    top: 0; left: 0; right: 0; bottom: 0;
    background: repeating-linear-gradient(45deg, transparent, transparent 10px, rgba(138, 43, 226, 0.05) 10px, rgba(138, 43, 226, 0.05) 20px);
    z-index: 0;
}

/* === THEME: SWISS === */
.theme-swiss .slide { 
    background: #f4f4f4; 
    color: #000; 
    font-family: 'Inter', 'Helvetica Neue', Arial, sans-serif; 
    position: relative; 
    overflow: hidden;
}
.theme-swiss .grid-bg {
    position: absolute;
    top: 0; left: 0; right: 0; bottom: 0;
    background-image: 
        linear-gradient(#e5e5e5 1px, transparent 1px),
        linear-gradient(90deg, #e5e5e5 1px, transparent 1px);
    background-size: 40px 40px;
    z-index: 0;
}
.theme-swiss .header { 
    position: relative;
    z-index: 1;
    border-bottom: 4px solid #000; 
    padding-bottom: 15px; 
    margin-bottom: 25px; 
    display: flex; 
    justify-content: space-between; 
    align-items: flex-end;
}
.theme-swiss .header-title {
    font-weight: 900;
    font-size: 2.5rem;
    line-height: 0.9;
    letter-spacing: -1.5px;
    text-transform: uppercase;
}
.theme-swiss .header-number {
    font-weight: 900;
    font-size: 4rem;
    line-height: 0.7;
    letter-spacing: -3px;
    opacity: 0.1;
    position: absolute;
    top: -10px;
    right: 0;
}
.theme-swiss .item { 
    border-top: 2px solid #000; 
    padding: 12px 0; 
    display: flex; 
    gap: 15px; 
    align-items: flex-start; 
    font-weight: 600; 
    color: #000; 
    position: relative;
    z-index: 1;
}
.theme-swiss .stat-bar-bg { 
    border: 2px solid #000; 
    height: 16px; 
    background: #fff; 
}
.theme-swiss .stat-bar-fill { 
    background: #ff3b30; 
}
.theme-swiss .slide.cover { 
    background: #ff3b30; 
    color: #fff; 
}

/* === THEME: RETRO WEB-SLINGER (original 60s comic-book style) === */
.theme-webslinger .slide {
    background: radial-gradient(rgba(214,40,40,0.16) 1.4px, transparent 1.6px) 0 0 / 9px 9px, #f6ecd2;
    border: 5px solid #111; color: #111; font-family: 'Poppins', sans-serif; position: relative;
    box-shadow: 8px 8px 0 #1c3f94;
}
.theme-webslinger .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 4px solid #111; padding-bottom: 8px; margin-bottom: 16px; }
.theme-webslinger .year-tag { font-family: 'Bangers', cursive; font-size: 1.05rem; letter-spacing: 1.5px; background: #d62828; color: #fff; border: 3px solid #111; padding: 1px 10px; transform: skew(-8deg); display: inline-block; }
.theme-webslinger .month-title { font-family: 'Bangers', cursive; font-size: 2.5rem; line-height: 1; letter-spacing: 1px; color: #d62828; text-shadow: 3px 3px 0 #1c3f94; }
.theme-webslinger .subtitle { display: inline-block; background: #ffd60a; border: 2px solid #111; padding: 1px 8px; font-weight: 800; font-size: 0.7rem; text-transform: uppercase; transform: rotate(-2deg); margin-top: 4px; }
.theme-webslinger .item { background: #fff; border: 3px solid #111; box-shadow: 4px 4px 0 #1c3f94; padding: 8px 10px; margin-bottom: 10px; display: flex; gap: 10px; align-items: center; font-weight: 600; }
.theme-webslinger .item:nth-child(even) { box-shadow: 4px 4px 0 #d62828; }
.theme-webslinger .comparison-box { background: #fff; border: 3px solid #111 !important; border-radius: 0 !important; box-shadow: 5px 5px 0 #d62828; }
.theme-webslinger .stat-bar-bg { background: #fff; border: 2px solid #111; height: 14px; border-radius: 0; }
.theme-webslinger .stat-bar-fill { background: repeating-linear-gradient(45deg, #d62828 0 6px, #a91d1d 6px 12px); }
.theme-webslinger .slide.cover {
    background:
      repeating-radial-gradient(circle at 50% 42%, transparent 0 34px, rgba(0,0,0,0.28) 34px 36px),
      repeating-conic-gradient(from 0deg at 50% 42%, rgba(0,0,0,0.28) 0deg 1.2deg, transparent 1.2deg 30deg),
      radial-gradient(circle at 50% 42%, #e63946, #a4161a 75%);
    color: #fff;
}
.theme-webslinger .big-title { font-family: 'Bangers', cursive; font-size: 3.8rem; line-height: 0.95; letter-spacing: 2px; color: #ffd60a; text-shadow: 4px 4px 0 #111; -webkit-text-stroke: 1.5px #111; }
.theme-webslinger .comic-burst { font-family: 'Bangers', cursive; background: #ffd60a; color: #d62828; border: 3px solid #111; padding: 18px 26px; clip-path: polygon(50% 0,61% 22%,85% 10%,77% 35%,100% 45%,78% 58%,90% 85%,63% 74%,50% 100%,38% 74%,10% 88%,22% 58%,0 45%,23% 35%,14% 10%,38% 22%); }

/* === THEME: DOOMSDAY PROTOCOL (original dark cinematic team-up style) === */
.theme-doomsday .slide {
    background:
      radial-gradient(circle at 50% -10%, rgba(124,255,160,0.16), transparent 55%),
      repeating-linear-gradient(90deg, rgba(255,255,255,0.025) 0 1px, transparent 1px 38px),
      linear-gradient(160deg, #0b0f14 0%, #121a14 60%, #0b0f14 100%);
    border: 1px solid #34453a; outline: 2px solid #182219; outline-offset: -7px;
    color: #e8efe6; font-family: 'Exo 2', sans-serif; position: relative;
    box-shadow: 0 0 30px rgba(124,255,160,0.12);
}
.theme-doomsday .slide::before { content: ''; position: absolute; top: 0; left: 0; right: 0; height: 3px; background: linear-gradient(90deg, transparent, #7cffa0, transparent); }
.theme-doomsday .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid rgba(124,255,160,0.25); padding-bottom: 8px; margin-bottom: 18px; }
.theme-doomsday .year-tag { font-family: 'Orbitron', sans-serif; font-size: 0.68rem; letter-spacing: 3px; color: #7cffa0; text-transform: uppercase; }
.theme-doomsday .month-title { font-family: 'Saira Stencil One', sans-serif; font-size: 2.3rem; line-height: 1.05; letter-spacing: 2px; color: #fff; text-shadow: 0 0 18px rgba(124,255,160,0.45); }
.theme-doomsday .subtitle { font-family: 'Orbitron', sans-serif; font-size: 0.62rem; letter-spacing: 3px; color: #9aa89a; text-transform: uppercase; }
.theme-doomsday .item { background: linear-gradient(90deg, rgba(124,255,160,0.09), rgba(255,255,255,0.02)); border-left: 3px solid #7cffa0; padding: 9px 12px; margin-bottom: 9px; display: flex; gap: 10px; align-items: center; clip-path: polygon(0 0, calc(100% - 10px) 0, 100% 10px, 100% 100%, 0 100%); }
.theme-doomsday .comparison-box { background: rgba(255,255,255,0.03); border: 1px solid rgba(124,255,160,0.35) !important; border-radius: 0 !important; }
.theme-doomsday .stat-bar-bg { background: rgba(255,255,255,0.08); height: 6px; border-radius: 0; }
.theme-doomsday .stat-bar-fill { background: linear-gradient(90deg, #2e7d32, #7cffa0); box-shadow: 0 0 10px #7cffa0; }
.theme-doomsday .slide.cover { background: radial-gradient(circle at 50% 34%, rgba(124,255,160,0.28), transparent 52%), linear-gradient(180deg, #05070a, #0e1510 70%, #05070a); }
.theme-doomsday .big-title { font-family: 'Saira Stencil One', sans-serif; font-size: 3.2rem; line-height: 1; letter-spacing: 4px; color: #fff; text-shadow: 0 0 25px rgba(124,255,160,0.6); }
.theme-doomsday .ring { width: 150px; height: 150px; border-radius: 50%; border: 2px solid rgba(124,255,160,0.7); box-shadow: 0 0 30px rgba(124,255,160,0.45), inset 0 0 30px rgba(124,255,160,0.25); background: repeating-conic-gradient(rgba(124,255,160,0.35) 0deg 4deg, transparent 4deg 30deg); display: flex; align-items: center; justify-content: center; }

/* === THEME: BOLLYWOOD === */
.theme-bollywood .slide { 
    background: radial-gradient(circle at center, #4a004a 0%, #1a001a 100%); 
    border: 4px solid #ffd700; 
    box-shadow: 0 0 20px rgba(255, 215, 0, 0.3);
    color: #fff; 
    font-family: 'Rozha One', serif; 
    position: relative;
    overflow: hidden;
}
.theme-bollywood .slide::before {
    content: '';
    position: absolute;
    top: 10px; left: 10px; right: 10px; bottom: 10px;
    border: 2px dashed #ffd700;
    pointer-events: none;
    z-index: 1;
}
.theme-bollywood .header { 
    text-align: center; 
    margin-bottom: 20px; 
    position: relative;
    z-index: 2;
}
.theme-bollywood .year-tag {
    background: #ffd700;
    color: #4a004a;
    padding: 2px 10px;
    font-size: 0.8rem;
    font-weight: bold;
    display: inline-block;
    margin-bottom: 5px;
    box-shadow: 2px 2px 0 #fff;
}
.theme-bollywood .month-title {
    font-size: 2.5rem;
    color: #ffd700;
    text-shadow: 2px 2px 0 #d32f2f;
    line-height: 1.1;
}
.theme-bollywood .item { 
    background: rgba(255, 215, 0, 0.1); 
    border-left: 4px solid #d32f2f; 
    padding: 10px; 
    display: flex; 
    gap: 10px; 
    align-items: center; 
    margin-bottom: 10px; 
    font-family: 'Poppins', sans-serif; /* Readable font for body */
    position: relative;
    z-index: 2;
}
.theme-bollywood .stat-bar-bg { background: rgba(255,255,255,0.1); border: 1px solid #ffd700; }
.theme-bollywood .stat-bar-fill { background: linear-gradient(90deg, #d32f2f, #ffd700); }
.theme-bollywood .slide.cover { 
    background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cg fill='%23fff' fill-opacity='0.35'%3E%3Ccircle cx='12' cy='18' r='0.9'/%3E%3Ccircle cx='64' cy='9' r='0.6'/%3E%3Ccircle cx='98' cy='40' r='1'/%3E%3Ccircle cx='30' cy='70' r='0.7'/%3E%3Ccircle cx='82' cy='88' r='0.8'/%3E%3Ccircle cx='50' cy='110' r='0.6'/%3E%3Ccircle cx='110' cy='104' r='0.7'/%3E%3C/g%3E%3C/svg%3E"), linear-gradient(135deg, #d32f2f 0%, #4a004a 100%);
}
.theme-bollywood .curtain {
    position: absolute;
    top: 0; width: 50%; height: 100px;
    background: #d32f2f;
    border-radius: 0 0 50% 50%;
    z-index: 0;
    box-shadow: 0 5px 15px rgba(0,0,0,0.5);
}
.theme-bollywood .curtain.left { left: 0; transform: skewX(10deg); }
.theme-bollywood .curtain.right { right: 0; transform: skewX(-10deg); }

/* === THEME: POKEMON === */
.theme-pokemon .slide {
    background: #9ca04c; /* Gameboy screen green/grey */
    border: 15px solid #dc2626; /* Pokedex Red */
    border-radius: 10px 10px 40px 10px; /* Pokedex shape */
    color: #0f380f; /* Gameboy dark green text */
    font-family: 'Courier New', monospace; /* Fallback for pixel font */
    position: relative;
    box-shadow: 5px 5px 0 #8b0000;
}
.theme-pokemon .screen-glare {
    position: absolute;
    top: 0; left: 0; right: 0; height: 100%;
    background: linear-gradient(135deg, rgba(255,255,255,0.2) 0%, rgba(255,255,255,0) 20%);
    pointer-events: none;
    z-index: 10;
}
.theme-pokemon .header {
    background: #0f380f;
    color: #9ca04c;
    padding: 8px;
    margin: -15px -15px 15px -15px;
    border-bottom: 4px solid #8b0000;
    display: flex;
    align-items: center;
    gap: 10px;
}
.theme-pokemon .blue-light {
    width: 16px; height: 16px;
    background: #3b82f6;
    border-radius: 50%;
    border: 2px solid #fff;
    box-shadow: 0 0 5px #3b82f6;
}
.theme-pokemon .header-text {
    font-size: 0.8rem;
    text-transform: uppercase;
    letter-spacing: 1px;
    font-weight: bold;
}
.theme-pokemon .item {
    background: #8bac0f; /* Lighter gameboy green */
    border: 2px solid #0f380f;
    padding: 8px;
    margin-bottom: 8px;
    display: flex;
    align-items: center;
    gap: 10px;
    box-shadow: 2px 2px 0 rgba(15, 56, 15, 0.5);
    font-size: 0.75rem;
    font-weight: bold;
}
.theme-pokemon .stat-bar-bg {
    background: #8bac0f;
    border: 2px solid #0f380f;
    height: 12px;
}
.theme-pokemon .stat-bar-fill {
    background: #0f380f;
}
.theme-pokemon .slide.cover {
    background: #dc2626;
    color: #fff;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    border: none;
    border-radius: 0;
}
.theme-pokemon .pokeball-center {
    width: 120px; height: 120px;
    background: #fff;
    border: 8px solid #2d2d2d;
    border-radius: 50%;
    position: relative;
    margin-bottom: 20px;
    overflow: hidden;
}
.theme-pokemon .pokeball-top {
    position: absolute;
    top: 0; left: 0; right: 0; height: 50%;
    background: #dc2626;
    border-bottom: 8px solid #2d2d2d;
}
.theme-pokemon .pokeball-button {
    position: absolute;
    top: 50%; left: 50%;
    transform: translate(-50%, -50%);
    width: 30px; height: 30px;
    background: #fff;
    border: 4px solid #2d2d2d;
    border-radius: 50%;
    z-index: 10;
}

/* === THEME: SHINCHAN === */
.theme-shinchan .slide {
    background: #fff;
    background-image: 
        radial-gradient(#ffd700 20%, transparent 20%), 
        radial-gradient(#ff6b6b 20%, transparent 20%);
    background-position: 0 0, 20px 20px;
    background-size: 40px 40px;
    border: 8px solid #ff6b6b;
    border-radius: 20px;
    color: #333;
    font-family: 'Chewy', cursive;
    position: relative;
    overflow: hidden;
}
.theme-shinchan .header {
    background: #ff6b6b;
    color: #fff;
    padding: 10px;
    margin: -15px -15px 15px -15px;
    border-bottom: 4px dashed #fff;
    text-align: center;
    transform: rotate(-1deg);
}
.theme-shinchan .header-title {
    font-size: 2rem;
    text-shadow: 2px 2px 0 #333;
    line-height: 1;
}
.theme-shinchan .item {
    background: #fff;
    border: 3px solid #333;
    border-radius: 15px;
    padding: 10px;
    margin-bottom: 10px;
    box-shadow: 4px 4px 0 #ffd700;
    display: flex;
    align-items: center;
    gap: 10px;
    font-size: 1.1rem;
}
.theme-shinchan .stat-bar-bg {
    background: #fff;
    border: 3px solid #333;
    height: 15px;
    border-radius: 10px;
}
.theme-shinchan .stat-bar-fill {
    background: #ff6b6b;
    border-radius: 8px;
    border-right: 2px solid #333;
}
.theme-shinchan .slide.cover {
    background: #ffd700;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    border: 8px solid #ff6b6b;
}
.theme-shinchan .chocobi-box {
    width: 180px;
    height: 240px;
    background: #ff69b4;
    border: 4px solid #333;
    position: relative;
    margin-bottom: 20px;
    display: flex;
    align-items: center;
    justify-content: center;
    transform: rotate(3deg);
    box-shadow: 8px 8px 0 rgba(0,0,0,0.2);
}
.theme-shinchan .chocobi-star {
    position: absolute;
    color: #ffd700;
    font-size: 2rem;
    text-shadow: 2px 2px 0 #333;
}

/* === THEME: GLASSMORPHISM === */
.theme-glassmorphism .slide { 
    background: linear-gradient(135deg, #0f0c29, #302b63, #24243e); 
    color: #fff; 
    font-family: 'Outfit', sans-serif; 
    position: relative; 
    overflow: hidden; 
}
.theme-glassmorphism .glass-card {
    background: rgba(255, 255, 255, 0.05);
    backdrop-filter: blur(10px);
    -webkit-backdrop-filter: blur(10px);
    border: 1px solid rgba(255, 255, 255, 0.1);
    box-shadow: 0 8px 32px 0 rgba(0, 0, 0, 0.37);
    border-radius: 16px;
}
.theme-glassmorphism .header { 
    display: flex; 
    justify-content: space-between; 
    align-items: center; 
    margin-bottom: 20px; 
    padding-bottom: 10px; 
    border-bottom: 1px solid rgba(255,255,255,0.1);
}
.theme-glassmorphism .month-title { 
    font-weight: 700; 
    font-size: 2.2rem; 
    letter-spacing: -0.5px;
    background: linear-gradient(to bottom right, #fff, #a5b4fc);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    margin-bottom: 4px;
}
.theme-glassmorphism .subtitle {
    font-size: 0.85rem;
    color: rgba(255,255,255,0.6);
    text-transform: uppercase;
    letter-spacing: 2px;
}
.theme-glassmorphism .item { 
    background: rgba(255, 255, 255, 0.03); 
    border: 1px solid rgba(255, 255, 255, 0.05);
    border-radius: 12px; 
    padding: 12px; 
    display: flex; 
    gap: 12px; 
    align-items: center; 
    margin-bottom: 12px; 
    transition: all 0.2s ease;
}
.theme-glassmorphism .item:hover {
    background: rgba(255, 255, 255, 0.08);
    border-color: rgba(255, 255, 255, 0.2);
    transform: translateY(-2px);
}
.theme-glassmorphism .stat-bar-bg { 
    background: rgba(255,255,255,0.1); 
    border-radius: 10px; 
    height: 6px;
}
.theme-glassmorphism .stat-bar-fill { 
    background: linear-gradient(90deg, #4facfe 0%, #00f2fe 100%); 
    border-radius: 10px;
    box-shadow: 0 0 15px rgba(79, 172, 254, 0.4);
}
.theme-glassmorphism .slide.cover { 
    text-align: center; 
}
.theme-glassmorphism .orb {
    position: absolute;
    border-radius: 50%;
    filter: blur(60px);
    z-index: 0;
    opacity: 0.6;
}

/* === THEME: DEMON SLAYER === */
.theme-demonslayer .slide { background: #fff; border: 8px solid #1e272e; font-family: 'Shippori Mincho', serif; color: #1e272e; }
.theme-demonslayer .header { border-bottom: 2px solid #1e272e; margin-bottom: 20px; padding-bottom: 10px; display: flex; justify-content: space-between; }
.theme-demonslayer .year-tag { font-family: 'Reggae One', system-ui; font-weight: 900; color: #1e272e; font-size: 0.9rem; letter-spacing: 2px; text-transform: uppercase; }
.theme-demonslayer .slide-number { font-weight: 700; font-size: 1rem; color: #fff; background: #1e272e; padding: 4px 10px; border-radius: 4px; }
.theme-demonslayer .month-title { font-family: 'Reggae One', system-ui; font-size: 2.5rem; line-height: 1; margin-bottom: 5px; color: #1e272e; border-left: 5px solid #2ecc71; padding-left: 15px; }
.theme-demonslayer .subtitle { font-size: 0.9rem; color: #3498db; text-transform: uppercase; letter-spacing: 1px; font-weight: 700; padding-left: 20px; }
.theme-demonslayer .item { background: #f5f5f5; border-bottom: 2px solid #ddd; padding: 10px; display: flex; gap: 12px; align-items: center; font-weight: 700; color: #1e272e; }
.theme-demonslayer .item:hover { background: #fff; border-bottom-color: #2ecc71; }
.theme-demonslayer .stat-bar-fill { background: #2ecc71; }
.theme-demonslayer .slide.cover { background: #1e272e; color: #fff; text-align: center; border-color: #2ecc71; }
.theme-demonslayer .slide.cover .big-title { font-family: 'Reggae One', system-ui; font-size: 4.5rem; line-height: 0.9; margin-bottom: 20px; color: #fff; text-shadow: 3px 3px 0px #2ecc71; }
.theme-demonslayer .slide.cover .highlight { display: block; font-size: 2.5rem; color: #2ecc71; letter-spacing: 5px; margin-top: 10px; }
.theme-demonslayer .comparison-box { background: #f5f5f5; border: 2px solid #1e272e; padding: 15px; margin-bottom: 10px; }
.theme-demonslayer .comparison-box .text-xs { color: #3498db; }

/* === THEME: SPOTIFY === */
.theme-spotify .slide { 
    background: linear-gradient(180deg, #404040 0%, #121212 100%); 
    color: #fff; 
    font-family: 'Circular Std', 'Helvetica Neue', Helvetica, Arial, sans-serif; 
    position: relative; 
}
.theme-spotify .header { 
    display: flex; 
    justify-content: space-between; 
    align-items: flex-end; 
    margin-bottom: 20px; 
}
.theme-spotify .month-title { 
    font-weight: 900; 
    font-size: 2.5rem; 
    letter-spacing: -1px;
    color: #fff;
    line-height: 1;
}
.theme-spotify .subtitle {
    font-size: 0.8rem;
    color: #b3b3b3;
    text-transform: uppercase;
    letter-spacing: 1px;
    font-weight: 700;
}
.theme-spotify .item { 
    display: flex; 
    align-items: center; 
    gap: 12px; 
    padding: 8px 12px;
    border-radius: 4px;
    transition: background 0.2s;
}
.theme-spotify .item:hover {
    background: rgba(255,255,255,0.1);
}
.theme-spotify .track-number {
    color: #b3b3b3;
    font-size: 0.9rem;
    width: 20px;
    text-align: center;
}
.theme-spotify .track-info {
    flex: 1;
}
.theme-spotify .track-title {
    font-weight: 700;
    color: #fff;
    font-size: 0.95rem;
}
.theme-spotify .track-artist {
    font-size: 0.75rem;
    color: #b3b3b3;
}
.theme-spotify .stat-bar-bg { 
    background: #404040; 
    height: 4px; 
    border-radius: 2px; 
}
.theme-spotify .stat-bar-fill { 
    background: #1DB954; 
    border-radius: 2px; 
}
.theme-spotify .slide.cover { 
    background: linear-gradient(180deg, #535353 0%, #121212 100%); 
    text-align: center; 
}
.theme-spotify .album-art {
    box-shadow: 0 10px 30px rgba(0,0,0,0.5);
}
.theme-spotify .progress-bar {
    width: 100%;
    height: 4px;
    background: #404040;
    border-radius: 2px;
    margin-top: 20px;
    position: relative;
}
.theme-spotify .progress-fill {
    height: 100%;
    background: #fff;
    border-radius: 2px;
    position: relative;
}
.theme-spotify .progress-fill::after {
    content: '';
    position: absolute;
    right: -6px;
    top: -4px;
    width: 12px;
    height: 12px;
    background: #fff;
    border-radius: 50%;
}

`;

// --- ICONS & ASSETS ---
const getIcons = (t: string) => {
  if (t === 'sololeveling' || t === 'hunter') return { bullet: '▶', buff: '▲', debuff: '▼' };
  if (t === 'naruto') return { bullet: '⚔️', buff: '🔥', debuff: '🩸' };
  if (t === 'jjk') return { bullet: '🤞', buff: '⚡', debuff: '🩸' };
  if (t === 'demonslayer') return { bullet: '🗡️', buff: '🌊', debuff: '🕸️' };
  if (t === 'neobrutalism') return { bullet: '★', buff: '+', debuff: '-' };
  if (t === 'spotify') return { bullet: '▶', buff: '💚', debuff: '🚫' };
  if (t === 'onepiece') return { bullet: '⚓', buff: '💪', debuff: '💀' };
  if (t === 'suits') return { bullet: '📋', buff: '📈', debuff: '⚠️' };
  if (t === 'friends') return { bullet: '☕', buff: '🎸', debuff: '🦖' };
  if (t === 'bollywood') return { bullet: '🎬', buff: '✨', debuff: '💔' };
  if (t === 'swiss') return { bullet: '■', buff: '+', debuff: '-' };
  if (t === 'aesthetic') return { bullet: '🌸', buff: '✨', debuff: '☁️' };
  if (t === 'pokemon') return { bullet: '▶', buff: '▲', debuff: '▼' };
  if (t === 'shinchan') return { bullet: '⭐', buff: '🐘', debuff: '🥦' };
  if (t === 'instagram') return { bullet: '❤️', buff: '🔥', debuff: '💔' };
  if (t === 'harrypotter') return { bullet: '⚡', buff: '✨', debuff: '🐍' };
  if (t === 'webslinger') return { bullet: '🕸️', buff: '💥', debuff: '💢' };
  if (t === 'doomsday') return { bullet: '◆', buff: '▲', debuff: '⚠' };
  return { bullet: '•', buff: '✓', debuff: '✕' };
};

// --- HELPER COMPONENTS ---

const Header = ({ theme, title, number }: { theme: ThemeId, title: string, number: string }) => {
  if (theme === 'harrypotter') {
    return (
      <div className="header">
        <div className="year-tag">{title}</div>
        <div style={{fontSize: '0.8rem', marginTop: '5px', fontFamily: "'Cinzel', serif"}}>Page {number}</div>
      </div>
    );
  }
  if (theme === 'swiss') {
    return (
      <div className="header">
        <div className="header-title">{title}</div>
        <div className="header-number">{number}</div>
      </div>
    );
  }
  if (theme === 'neobrutalism') {
    return (
      <div className="header-bar">
        <span className="year-tag">{title}</span>
        <span className="slide-number">{number}</span>
      </div>
    );
  }
  if (theme === 'friends') {
    return (
      <div className="header">
        <div className="friends-title" style={{fontSize: '1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '5px'}}>
            The One With
            <div className="flex gap-1 ml-2">
                <span className="friends-dot dot-red"></span>
                <span className="friends-dot dot-blue"></span>
                <span className="friends-dot dot-yellow"></span>
            </div>
        </div>
        <div style={{fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '1px', fontWeight: 'bold', marginTop: '5px'}}>{title}</div>
      </div>
    );
  }
  if (theme === 'onepiece') {
    return (
      <div className="header">
        <div className="year-tag" style={{fontSize: '1.2rem'}}>{title === 'Timeline' ? 'LOGBOOK' : title}</div>
        <div style={{fontSize: '0.8rem', marginTop: '5px'}}>{number}</div>
      </div>
    );
  }
  if (theme === 'suits') {
    return (
      <div className="header">
        <div className="suits-title" style={{fontSize: '1.5rem'}}>{title === 'Timeline' ? 'CASE FILE' : title}</div>
        <div style={{fontSize: '0.7rem', textTransform: 'uppercase', color: '#c9a227', letterSpacing: '2px'}}>Exhibit {number}</div>
      </div>
    );
  }
  if (theme === 'sololeveling' || theme === 'hunter') {
    return (
        <div className="header">
            <span className="year-tag">SYSTEM: {title}</span>
            <span className="slide-number">{number}</span>
        </div>
    );
  }
  
  if (theme === 'demonslayer') {
    return (
      <div className="header">
        <span className="year-tag">{title}</span>
        <span className="slide-number">{number}</span>
      </div>
    );
  }

  if (theme === 'spotify') {
    return (
      <div className="header">
        <div>
            <div className="subtitle">PLAYLIST</div>
            <div className="month-title" style={{fontSize: '2rem'}}>{title}</div>
        </div>
        <div style={{fontSize: '3rem', color: '#1DB954', lineHeight: 0.5}}>•</div>
      </div>
    );
  }

  if (theme === 'aesthetic') {
    return (
      <div className="header">
        <div className="month-title">{title}</div>
        <div className="subtitle">Chapter {number}</div>
      </div>
    );
  }

  if (theme === 'pokemon') {
    return (
      <div className="header">
        <div className="blue-light"></div>
        <div className="header-text">{title}</div>
        <div style={{marginLeft: 'auto', fontSize: '0.7rem'}}>No. {number}</div>
      </div>
    );
  }

  if (theme === 'shinchan') {
    return (
      <div className="header">
        <div className="header-title">{title}</div>
        <div style={{fontSize: '0.8rem', fontWeight: 'bold', background: '#fff', color: '#ff6b6b', display: 'inline-block', padding: '2px 8px', borderRadius: '10px', transform: 'rotate(2deg)'}}>
            Episode {number}
        </div>
      </div>
    );
  }


  return (
    <div className="header">
      <span className="year-tag">{title}</span>
      <span style={{fontWeight: 700, opacity: 0.5}}>{number}</span>
    </div>
  );
};

const RenderList = ({ items, icon, theme }: { items: string[], icon: string, theme: ThemeId }) => {
  if (theme === 'spotify') {
      return (
        <div className="list">
          {(items || []).map((item, i) => (
            <div key={i} className="item">
              <div className="track-number">{i + 1}</div>
              <div className="track-info">
                  <div className="track-title">{item}</div>
                  <div className="track-artist">Original Mix</div>
              </div>
              <div className="text-[#1DB954] text-xl">♡</div>
            </div>
          ))}
        </div>
      );
  }

  const itemClass = theme === 'friends' ? 'episode' : 'item';
  return (
    <div className="list">
      {(items || []).map((item, i) => (
        <div key={i} className={itemClass}>
          <span className="icon text-xl">{icon}</span>
          <span className="text-sm leading-snug">{item}</span>
        </div>
      ))}
    </div>
  );
};

// --- MAIN RENDERER ---

// New Radar Chart Component
const RadarChart = ({ stats, color }: { stats: { name: string; value: number }[]; color: string }) => {
  const size = 300;
  const center = size / 2;
  const radius = (size / 2) - 60; // Leave room for labels
  const angleStep = (Math.PI * 2) / stats.length;

  const getPoint = (index: number, value: number) => {
    const angle = index * angleStep - Math.PI / 2;
    const r = (value / 100) * radius;
    const x = center + Math.cos(angle) * r;
    const y = center + Math.sin(angle) * r;
    return `${x},${y}`;
  };

  const polygonPoints = stats.map((s, i) => getPoint(i, s.value)).join(' ');
  const bgPolygonPoints = stats.map((_, i) => getPoint(i, 100)).join(' ');
  const midPolygonPoints = stats.map((_, i) => getPoint(i, 50)).join(' ');

  return (
    <div className="flex items-center justify-center w-full h-full">
      <svg width={size} height={size} className="overflow-visible">
        {/* Background Grid */}
        <polygon points={bgPolygonPoints} fill="none" stroke={color} strokeOpacity="0.3" strokeWidth="1" />
        <polygon points={midPolygonPoints} fill="none" stroke={color} strokeOpacity="0.1" strokeWidth="1" />
        
        {/* Data Polygon */}
        <polygon points={polygonPoints} fill={color} fillOpacity="0.4" stroke={color} strokeWidth="2" />
        
        {/* Labels */}
        {stats.map((stat, i) => {
            const angle = i * angleStep - Math.PI / 2;
            const labelRadius = radius + 25;
            const x = center + Math.cos(angle) * labelRadius;
            const y = center + Math.sin(angle) * labelRadius;
            return (
                <text 
                  key={i} 
                  x={x} 
                  y={y} 
                  fill={color} 
                  fontSize="12" 
                  fontWeight="bold" 
                  textAnchor="middle" 
                  alignmentBaseline="middle"
                  style={{ textShadow: '0 0 4px rgba(0,0,0,0.8)' }}
                >
                    {stat.name}
                </text>
            )
        })}
      </svg>
    </div>
  );
};

const InstagramThemeRenderer: React.FC<Props> = ({ data: rawData, themeId, maxSlides, compact = false, withStyles = true }) => {
  // Single-string fields can't spill onto another slide, so show a carousel-length
  // version (full sentence when it fits, otherwise cut at a word with an ellipsis).
  const data = useMemo<RecapData>(() => ({
    ...rawData,
    evolution: {
      from: shortenForSlide(rawData.evolution?.from, 170),
      to: shortenForSlide(rawData.evolution?.to, 170),
    },
    quote: shortenForSlide(rawData.quote, 160),
    mindsetEvolution: shortenForSlide(rawData.mindsetEvolution, 220),
  }), [rawData]);
  const rootRef = useRef<HTMLDivElement>(null);

  // Shrink text on any slide whose content doesn't fit its fixed frame.
  // Re-run once web fonts finish loading, since they change text metrics.
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    let cancelled = false;
    const refit = () => { if (!cancelled && rootRef.current) fitSlides(rootRef.current); };
    refit();
    document.fonts?.ready.then(refit);
    // Tailwind's CDN build injects styles asynchronously; fit again once it has.
    const t1 = window.setTimeout(refit, 300);
    const t2 = window.setTimeout(refit, 1200);
    return () => { cancelled = true; window.clearTimeout(t1); window.clearTimeout(t2); };
  }, [data, themeId, maxSlides]);

  const icons = getIcons(themeId);
  const fullData = data;
  const slides: React.ReactNode[] = [];
  
  // Theme specific colors for charts
  const getThemeColor = () => {
      if (themeId === 'sololeveling' || themeId === 'hunter') return '#00a8ff';
      if (themeId === 'naruto') return '#ff6600';
      if (themeId === 'demonslayer') return '#2ecc71';
      if (themeId === 'jjk') return '#8a2be2';
      if (themeId === 'neobrutalism') return '#ff00ff';
      if (themeId === 'onepiece') return '#8b0000';
      if (themeId === 'webslinger') return '#d62828';
      if (themeId === 'doomsday') return '#7cffa0';
      return '#ffffff';
  };

  // 1. Cover Slide
  slides.push(
    <div key="cover" className="slide cover flex flex-col w-[380px] h-[650px] p-8 shrink-0 relative">
       {themeId === 'spotify' ? (
           <div className="flex flex-col h-full relative z-10 p-4">
               <div className="w-full aspect-square bg-gradient-to-br from-[#333] to-[#000] shadow-2xl mb-8 relative group">
                   {data.userImage ? (
                       <img src={data.userImage} alt="User" className="w-full h-full object-cover shadow-[0_20px_50px_rgba(0,0,0,0.5)]" />
                   ) : (
                       <div className="w-full h-full flex items-center justify-center bg-[#282828] text-6xl text-[#b3b3b3]">♫</div>
                   )}
                   <div className="absolute bottom-4 left-4">
                       <div className="w-12 h-12 bg-[#1DB954] rounded-full flex items-center justify-center text-black text-2xl shadow-lg">
                           ▶
                       </div>
                   </div>
               </div>
               
               <div className="flex flex-col gap-1">
                   <h1 className="text-4xl font-black text-white leading-tight">Your {CURRENT_YEAR}<br/>On Repeat</h1>
                   <div className="text-[#b3b3b3] font-bold text-sm uppercase tracking-widest mt-2">
                       Top Listener • {data.username || "You"}
                   </div>
               </div>
               
               <div className="mt-auto">
                   <div className="progress-bar">
                       <div className="progress-fill" style={{width: '100%'}}></div>
                   </div>
                   <div className="flex justify-between text-[10px] text-[#b3b3b3] mt-2 font-mono">
                       <span>0:00</span>
                       <span>365:00</span>
                   </div>
               </div>
           </div>
       ) : themeId === 'swiss' ? (
           <div className="flex flex-col h-full relative z-10 p-8 bg-[#ff3b30] text-white">
               <div className="absolute top-0 left-0 w-full h-full grid grid-cols-2 pointer-events-none">
                   <div className="border-r border-white/20"></div>
                   <div></div>
               </div>
               
               <div className="relative z-10 h-full flex flex-col justify-between">
                   <div>
                       <div className="text-6xl font-black tracking-tighter leading-none mb-4">
                           YEAR<br/>RECAP
                       </div>
                       <div className="text-2xl font-bold tracking-tight">
                           {CURRENT_YEAR}
                       </div>
                   </div>
                   
                   <div className="w-full aspect-square bg-white p-2 shadow-[10px_10px_0_rgba(0,0,0,0.2)]">
                       {data.userImage ? (
                           <img src={data.userImage} alt="User" className="w-full h-full object-cover grayscale contrast-125" />
                       ) : (
                           <div className="w-full h-full bg-black flex items-center justify-center text-white text-6xl font-black">
                               {data.username ? data.username[0] : "U"}
                           </div>
                       )}
                   </div>
                   
                   <div>
                       <div className="border-t-4 border-white pt-4">
                           <div className="text-sm font-bold uppercase tracking-widest mb-1">Subject</div>
                           <div className="text-3xl font-black uppercase leading-none">
                               {data.username || "You"}
                           </div>
                       </div>
                   </div>
               </div>
           </div>
       ) : themeId === 'aesthetic' ? (
           /* AESTHETIC COVER */
           <div className="flex flex-col h-full relative z-10 justify-center items-center">
               <div className="sticker" style={{top: '20px', right: '20px', transform: 'rotate(15deg)'}}>✨</div>
               <div className="sticker" style={{bottom: '40px', left: '20px', transform: 'rotate(-10deg)'}}>🌸</div>
               
               <div className="polaroid-frame">
                   <div className="tape"></div>
                   <div className="w-full aspect-[4/5] bg-[#f8bbd0] overflow-hidden mb-4 relative">
                       {data.userImage ? (
                           <img src={data.userImage} alt="User" className="w-full h-full object-cover sepia-[.2]" />
                       ) : (
                           <div className="w-full h-full flex items-center justify-center text-6xl text-white">🎀</div>
                       )}
                   </div>
                   <div className="font-['Cormorant_Garamond'] text-2xl font-bold text-[#880e4f] italic">
                       {data.username || "My Year"}
                   </div>
               </div>
               
               <div className="text-center mt-4">
                   <h1 className="font-['Playfair_Display'] text-5xl italic text-[#d81b60] mb-2">
                       {CURRENT_YEAR}
                   </h1>
                   <div className="subtitle">AESTHETIC RECAP</div>
               </div>
           </div>
       ) : themeId === 'glassmorphism' ? (
           /* GLASSMORPHISM COVER */
           <div className="flex flex-col h-full relative z-10 justify-center items-center">
               <div className="orb w-64 h-64 bg-purple-600 top-[-50px] left-[-50px]"></div>
               <div className="orb w-64 h-64 bg-blue-500 bottom-[-50px] right-[-50px]"></div>
               
               <div className="glass-card p-8 w-full flex flex-col items-center relative z-10 border border-white/20">
                   <div className="text-sm font-bold tracking-[0.3em] text-blue-200 mb-4 uppercase">Year in Review</div>
                   <h1 className="text-6xl font-bold mb-2 bg-clip-text text-transparent bg-gradient-to-r from-white to-blue-200" style={{fontFamily: 'Outfit'}}>
                       {CURRENT_YEAR}
                   </h1>
                   <div className="w-16 h-1 bg-gradient-to-r from-blue-400 to-purple-500 rounded-full mb-8"></div>
                   
                   <div className="w-32 h-32 rounded-full p-1 bg-gradient-to-tr from-blue-400 to-purple-500 mb-6 shadow-[0_0_20px_rgba(79,172,254,0.3)]">
                       {data.userImage ? (
                           <img src={data.userImage} alt="User" className="w-full h-full rounded-full object-cover border-4 border-[#1a1a2e]" />
                       ) : (
                           <div className="w-full h-full rounded-full bg-[#1a1a2e] flex items-center justify-center text-4xl">✨</div>
                       )}
                   </div>
                   
                   <div className="text-xl font-medium tracking-wide">{data.username || "You"}</div>
               </div>
               
               <div className="mt-8 glass-card px-6 py-2 rounded-full text-xs font-bold tracking-widest uppercase text-white/70">
                   Recap Unlocked
               </div>
           </div>
       ) : themeId === 'neobrutalism' ? (
           /* NEO BRUTALISM COVER */
           <div className="flex flex-col h-full relative z-10">
               <div className="sticker">{SHORT_YEAR}</div>
               <div className="border-4 border-black bg-white p-4 mb-8 shadow-[8px_8px_0_#000] rotate-[-2deg]">
                   <div className="text-xs font-bold uppercase bg-black text-white inline-block px-2 py-1 mb-2">WARNING</div>
                   <h1 className="text-5xl font-black leading-none uppercase tracking-tighter">
                       YEAR<br/>RECAP<br/>{CURRENT_YEAR}
                   </h1>
               </div>
               
               <div className="flex-1 flex flex-col justify-center items-center">
                   <div className="w-48 h-48 border-4 border-black bg-[#00ffff] mb-6 relative shadow-[8px_8px_0_#000]">
                       {data.userImage ? (
                           <img src={data.userImage} alt="User" className="w-full h-full object-cover grayscale contrast-125" />
                       ) : (
                           <div className="w-full h-full flex items-center justify-center text-6xl font-black">?</div>
                       )}
                       <div className="absolute -bottom-4 -right-4 bg-[#ff00ff] border-4 border-black px-2 py-1 font-bold text-white text-sm">
                           USER_ID
                       </div>
                   </div>
                   <div className="bg-white border-4 border-black px-4 py-2 shadow-[4px_4px_0_#000] rotate-2">
                       <div className="text-2xl font-bold uppercase">{data.username || "ANONYMOUS"}</div>
                   </div>
               </div>
               
               <div className="mt-auto">
                   <div className="bg-black text-white p-2 font-mono text-xs text-center border-4 border-black">
                       STATUS: COMPLETED
                   </div>
               </div>
           </div>
       ) : themeId === 'onepiece' ? (
           <div className="flex flex-col items-center h-full justify-center">
               <div className="wanted-big">WANTED</div>
               <div className="text-xl font-bold text-[#8b0000] rotate-[-2deg] mb-6 font-[Rye]">DEAD OR ALIVE</div>
               <div className="w-56 h-56 bg-gray-200 border-4 border-[#2c1810] mb-6 flex items-center justify-center overflow-hidden relative">
                   {data.userImage ? (
                       <img src={data.userImage} alt="User" className="w-full h-full object-cover grayscale contrast-125 sepia" />
                   ) : (
                       <span className="text-8xl">🏴‍☠️</span>
                   )}
               </div>
               <div className="font-[Rye] text-3xl uppercase tracking-widest mb-2 text-[#2c1810] text-center leading-none">
                   {data.username || "THE CAPTAIN"}
               </div>
               <div className="bounty-val text-2xl">฿ {CURRENT_YEAR},000,000</div>
               <div className="absolute bottom-8 text-[#2c1810] font-bold opacity-60 text-xs">HARBOR HQ</div>
           </div>
       ) : themeId === 'bollywood' ? (
           /* BOLLYWOOD COVER */
           <div className="flex flex-col items-center justify-center h-full relative z-10">
               <div className="curtain left"></div>
               <div className="curtain right"></div>
               <div className="border-4 border-double border-[#ffd700] p-6 bg-black/30 backdrop-blur-sm text-center transform rotate-[-2deg]">
                   <div className="text-[#ffd700] text-xs uppercase tracking-widest mb-2">STUDIO 26 PRESENTS</div>
                   <h1 className="text-5xl text-white mb-2" style={{ textShadow: '3px 3px 0 #d32f2f' }}>
                       BLOCKBUSTER
                   </h1>
                   <h2 className="text-6xl text-[#ffd700] font-black mb-4" style={{ textShadow: '3px 3px 0 #d32f2f' }}>
                       {CURRENT_YEAR}
                   </h2>
                   <div className="text-white text-lg italic">Starring</div>
                   <div className="text-2xl font-bold text-[#ffd700] uppercase">{data.username || "SUPERSTAR"}</div>
               </div>
               <div className="mt-12 flex gap-2">
                   {[1,2,3,4,5].map(s => <span key={s} className="text-2xl text-[#ffd700]">★</span>)}
               </div>
               <div className="mt-4 text-white text-xs uppercase tracking-widest">In Cinemas Now</div>
           </div>
       ) : themeId === 'naruto' ? (
           /* NARUTO COVER */
           <div className="flex flex-col items-center justify-center h-full relative z-10">
               <div className="spiral-bg"></div>
               <div className="absolute top-0 left-0 w-full h-12 bg-[#1a1a1a] flex items-center justify-center z-20 border-b-4 border-[#888]">
                   <div className="w-24 h-8 bg-[#c0c0c0] rounded-sm flex items-center justify-center relative shadow-inner">
                       <div className="w-2 h-2 bg-[#1a1a1a] rounded-full absolute left-1"></div>
                       <div className="w-2 h-2 bg-[#1a1a1a] rounded-full absolute left-4"></div>
                       <div className="w-2 h-2 bg-[#1a1a1a] rounded-full absolute right-1"></div>
                       <div className="w-2 h-2 bg-[#1a1a1a] rounded-full absolute right-4"></div>
                       <div className="text-2xl">🍃</div>
                   </div>
               </div>
               <div className="border-4 border-black bg-[#f4e4bc] p-6 w-full max-w-[320px] shadow-[10px_10px_0_rgba(0,0,0,0.5)] rotate-1 relative z-10 mt-8">
                   <div className="text-center border-b-2 border-black pb-2 mb-4">
                       <h2 className="font-['Shojumaru'] text-2xl">NINJA INFO CARD</h2>
                   </div>
                   <div className="flex gap-4 mb-4">
                       <div className="w-24 h-32 bg-gray-300 border-2 border-black flex items-center justify-center overflow-hidden">
                            {data.userImage ? <img src={data.userImage} alt="User" className="w-full h-full object-cover" /> : <span className="text-4xl">👤</span>}
                       </div>
                       <div className="flex-1 flex flex-col justify-between text-left text-sm font-bold">
                           <div>
                               <div className="text-[10px] uppercase opacity-60">Name</div>
                               <div className="text-lg leading-none mb-2">{data.username || "Shinobi"}</div>
                           </div>
                           <div>
                               <div className="text-[10px] uppercase opacity-60">Rank</div>
                               <div className="text-lg leading-none mb-2 text-[#ff6600]">JONIN</div>
                           </div>
                           <div>
                               <div className="text-[10px] uppercase opacity-60">ID</div>
                               <div className="text-lg leading-none">012-345</div>
                           </div>
                       </div>
                   </div>
                   <div className="border-t-2 border-black pt-2 text-center">
                       <div className="font-['Shojumaru'] text-xl mb-1">{CURRENT_YEAR} MISSION REPORT</div>
                   </div>
               </div>
           </div>
       ) : themeId === 'jjk' ? (
           /* JJK COVER */
           <div className="flex flex-col items-center justify-center h-full relative z-10">
               <div className="cursed-energy-bg"></div>
               <div className="w-full max-w-[320px] bg-[#1a1a1a] border-2 border-[#8a2be2] p-6 relative shadow-[0_0_20px_rgba(138,43,226,0.3)]">
                   <div className="absolute top-0 left-0 bg-[#8a2be2] text-white text-xs px-2 py-1 font-bold">SORCERY ACADEMY</div>
                   <div className="flex justify-between items-start mt-6 mb-4">
                       <div className="w-24 h-32 bg-gray-800 border border-gray-600 flex items-center justify-center overflow-hidden">
                           {data.userImage ? <img src={data.userImage} alt="User" className="w-full h-full object-cover grayscale contrast-125" /> : <span className="text-4xl">👤</span>}
                       </div>
                       <div className="flex-1 ml-4 flex flex-col gap-2">
                           <div>
                               <div className="text-[10px] text-gray-400 uppercase">Name</div>
                               <div className="text-lg font-bold leading-none">{data.username || "Sorcerer"}</div>
                           </div>
                           <div>
                               <div className="text-[10px] text-gray-400 uppercase">Grade</div>
                               <div className="text-xl font-black text-[#8a2be2] leading-none">SPECIAL</div>
                           </div>
                           <div>
                               <div className="text-[10px] text-gray-400 uppercase">Year</div>
                               <div className="text-lg font-bold leading-none">{CURRENT_YEAR}</div>
                           </div>
                       </div>
                   </div>
                   <div className="border-t border-gray-600 pt-2 mt-2">
                       <div className="text-[10px] text-gray-400 uppercase mb-1">Cursed Technique</div>
                       <div className="text-sm font-bold">INFINITE FOCUS</div>
                   </div>
                   <div className="absolute bottom-2 right-2 w-16 h-16 border-4 border-red-600 rounded-full opacity-50 flex items-center justify-center rotate-[-15deg]">
                       <span className="text-red-600 text-[10px] font-bold uppercase">Approved</span>
                   </div>
               </div>
               <div className="mt-8 text-center">
                   <h1 className="text-4xl font-black text-white mb-2 tracking-tighter" style={{ textShadow: '2px 2px 0 #8a2be2' }}>
                       CURSED ENERGY
                   </h1>
                   <div className="text-[#8a2be2] text-sm uppercase tracking-[0.5em]">Recap Protocol</div>
               </div>
           </div>
       ) : themeId === 'sololeveling' || themeId === 'hunter' ? (
           /* SOLO LEVELING COVER */
           <div className="flex flex-col items-center justify-center h-full relative z-10">
               <div className="border border-[#00a8ff] bg-[#00a8ff]/10 px-4 py-1 rounded text-[#00a8ff] text-xs tracking-[0.2em] mb-8 animate-pulse">
                   SYSTEM NOTIFICATION
               </div>
               <h1 className="big-title mb-2 text-center text-5xl italic font-black tracking-tighter">
                   LEVEL UP
               </h1>
               <div className="text-2xl font-bold text-white mb-8 tracking-widest">
                   {CURRENT_YEAR} RECAP
               </div>
               <div className="w-full bg-[#00a8ff]/20 border border-[#00a8ff] p-6 rounded-lg backdrop-blur-sm">
                   <div className="text-[#00a8ff] text-xs uppercase tracking-widest mb-2">Player Name</div>
                   <div className="text-xl font-bold mb-4">{data.username || "The Player"}</div>
                   <div className="text-[#00a8ff] text-xs uppercase tracking-widest mb-2">Status</div>
                   <div className="text-xl font-bold text-[#00a8ff]">AWAKENED</div>
               </div>
           </div>
       ) : themeId === 'harrypotter' ? (
           /* HARRY POTTER COVER */
           <div className="flex flex-col items-center justify-center h-full relative z-10">
               <div className="border-4 double border-[#740001] p-8 w-full h-full flex flex-col items-center justify-center relative bg-[#f8e7be] text-[#2c1810]">
                   <div className="absolute top-4 left-4 w-16 h-16 opacity-20">
                       <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2L2 7l10 5 10-5-10-5zm0 9l2.5-1.25L12 8.5l-2.5 1.25L12 11zm0 2.5l-5-2.5-5 2.5L12 22l10-8.5-5-2.5-5 2.5z"/></svg>
                   </div>
                   <div className="font-['Cinzel'] text-center mb-6">
                       <div className="text-xl tracking-widest mb-2">ACADEMY OF MAGIC</div>
                       <div className="text-xs tracking-[0.2em]">and Arcane Studies</div>
                   </div>
                   
                   <div className="w-full h-px bg-[#740001] mb-8 relative">
                       <div className="absolute left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-[#f8e7be] px-2 text-2xl">⚡</div>
                   </div>

                   <div className="text-center mb-8">
                       <div className="font-['Cinzel_Decorative'] text-4xl font-bold mb-2 text-[#740001]">
                           {CURRENT_YEAR}
                       </div>
                       <div className="font-['Cinzel'] text-xl italic">Year in Review</div>
                   </div>

                   <div className="border-2 border-[#d3a625] p-4 w-full text-center relative">
                       <div className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-[#f8e7be] px-2 text-xs font-bold uppercase tracking-widest text-[#740001]">
                           Wizard Name
                       </div>
                       <div className="font-['Cinzel'] text-2xl font-bold">
                           {data.username || "The Apprentice"}
                       </div>
                   </div>
                   
                   <div className="mt-12 text-xs font-bold uppercase tracking-widest opacity-60">
                       Spell Complete
                   </div>
               </div>
           </div>
       ) : themeId === 'suits' ? (
           /* SUITS COVER */
           <div className="flex flex-col items-center justify-center h-full">
               <div className="border-2 border-[#c9a227] p-8 w-full h-full flex flex-col items-center justify-center relative">
                   <div className="absolute top-4 right-4 border-4 border-red-800 text-red-800 font-black text-xl p-2 rotate-[-15deg] opacity-80">
                       CONFIDENTIAL
                   </div>
                   <div className="suits-title text-center mb-4">CLOSER<br/>&amp;<br/>PARTNERS</div>
                   <div className="h-px w-20 bg-[#c9a227] my-6"></div>
                   <div className="text-center uppercase tracking-[0.3em] text-sm mb-2">Case File: {CURRENT_YEAR}</div>
                   <div className="text-3xl font-serif italic text-[#c9a227]">{data.username || "Managing Partner"}</div>
               </div>
           </div>
       ) : themeId === 'friends' ? (
           /* FRIENDS COVER */
           <div className="flex flex-col items-center justify-center h-full relative z-10">
               <div className="peephole-frame">
                   {data.userImage ? (
                       <img src={data.userImage} alt="User" />
                   ) : (
                       <div className="w-full h-full bg-[#f5f0e1] flex items-center justify-center text-6xl">☕</div>
                   )}
               </div>
               <div className="mt-6 text-center">
                   <div className="friends-title text-2xl mb-2">
                       The One Where
                   </div>
                   <div className="text-3xl font-bold mb-2 uppercase tracking-wider">
                       {data.username || "You"}
                   </div>
                   <div className="friends-title text-xl">
                       Recap {CURRENT_YEAR}
                   </div>
                   <div className="flex justify-center gap-2 mt-4">
                       <span className="friends-dot dot-red"></span>
                       <span className="friends-dot dot-blue"></span>
                       <span className="friends-dot dot-yellow"></span>
                       <span className="friends-dot dot-red"></span>
                       <span className="friends-dot dot-blue"></span>
                       <span className="friends-dot dot-yellow"></span>
                   </div>
               </div>
           </div>
       ) : themeId === 'pokemon' ? (
           /* POKEMON COVER */
           <div className="flex flex-col h-full relative z-10 items-center justify-center">
               <div className="screen-glare"></div>
               <div className="pokeball-center">
                   <div className="pokeball-top"></div>
                   <div className="pokeball-button"></div>
               </div>
               <div className="bg-white border-4 border-[#2d2d2d] p-4 mb-6 shadow-[4px_4px_0_rgba(0,0,0,0.2)] w-full text-center">
                   <h1 className="text-xl font-bold mb-2 text-[#2d2d2d] uppercase tracking-widest">
                       {CURRENT_YEAR} Recap
                   </h1>
                   <div className="text-xs font-bold text-[#2d2d2d] uppercase">
                       Trainer: {data.username || "Ash"}
                   </div>
               </div>
               <div className="w-full bg-[#8bac0f] border-4 border-[#0f380f] p-2 text-[#0f380f] text-xs font-bold uppercase text-center shadow-[inset_2px_2px_0_rgba(0,0,0,0.1)]">
                   Press Start
               </div>
           </div>
       ) : themeId === 'shinchan' ? (
           /* SHINCHAN COVER */
           <div className="flex flex-col h-full relative z-10 items-center justify-center">
               <div className="chocobi-box">
                   <div className="chocobi-star" style={{top: '10px', left: '10px'}}>⭐</div>
                   <div className="chocobi-star" style={{bottom: '10px', right: '10px'}}>⭐</div>
                   {data.userImage ? (
                       <img src={data.userImage} alt="User" className="w-[80%] h-[80%] object-cover border-4 border-white transform rotate(-2deg)" />
                   ) : (
                       <div className="text-6xl">🦖</div>
                   )}
               </div>
               <div className="bg-white border-4 border-[#333] p-4 transform rotate(-2deg) shadow-[8px_8px_0_#ff6b6b] mb-6 text-center">
                   <h1 className="text-4xl text-[#ff6b6b] mb-2" style={{textShadow: '2px 2px 0 #333'}}>
                       OI, {data.username || "KIDDO"}!
                   </h1>
                   <div className="text-xl font-bold text-[#333]">
                       {CURRENT_YEAR} RECAP
                   </div>
               </div>
               <div className="bg-[#4ecdc4] text-white px-6 py-2 rounded-full border-4 border-[#333] font-bold text-xl shadow-[4px_4px_0_#333]">
                   To be continued...
               </div>
           </div>

       ) : themeId === 'webslinger' ? (
           <div className="flex flex-col h-full relative z-10">
               <div className="flex justify-between items-start shrink-0">
                   <div className="bg-white text-black border-[3px] border-black px-2 py-1 font-['Bangers'] text-sm leading-tight text-center">ISSUE<br/><span className="text-2xl">#{SHORT_YEAR}</span></div>
                   <div className="bg-[#ffd60a] text-black border-[3px] border-black px-2 py-1 font-['Bangers'] text-lg">12¢</div>
               </div>
               <div className="flex-1 flex flex-col items-center justify-center text-center">
                   <div className="comic-burst text-xl mb-4 rotate-[-8deg]">POW!</div>
                   <h1 className="big-title">THE {CURRENT_YEAR}<br/>ORIGIN<br/>STORY!</h1>
               </div>
               <div className="bg-[#ffd60a] text-black border-[3px] border-black p-3 font-bold text-sm shadow-[5px_5px_0_#1c3f94] shrink-0">
                   <div className="font-['Bangers'] text-xs tracking-widest text-[#d62828]">STARRING {(data.username || 'YOU').toUpperCase()} IN…</div>
                   {data.oneLineSummary || 'A year worth retelling'}
               </div>
           </div>
       ) : themeId === 'doomsday' ? (
           <div className="flex flex-col h-full relative z-10 items-center text-center">
               <div className="year-tag shrink-0">Threat assessment // {CURRENT_YEAR}</div>
               <div className="flex-1 flex flex-col items-center justify-center">
                   <div className="ring mb-8"><span className="font-['Orbitron'] text-3xl font-black text-[#7cffa0]">{SHORT_YEAR}</span></div>
                   <h1 className="big-title">DOOMSDAY<br/>PROTOCOL</h1>
                   <div className="subtitle mt-3">Assembling {data.username || 'the year'}</div>
               </div>
               <div className="w-full border border-[#7cffa0]/40 bg-white/5 p-3 text-sm font-semibold shrink-0">{data.oneLineSummary || 'The year, assembled'}</div>
               <div className="subtitle mt-3 shrink-0">Classified · Level 7 clearance</div>
           </div>
       ) : (
           /* DEFAULT COVER */
           <div className="flex flex-col items-center justify-center h-full">
               <div className="year-tag mb-4">{themeId === 'suits' ? 'CLOSER & PARTNERS' : `${CURRENT_YEAR} RECAP`}</div>
               <h1 className="big-title mb-4 text-center">
                   {themeId === 'friends' ? `The One Where ${data.username || 'You'} Looked Back on ${CURRENT_YEAR}` : `${CURRENT_YEAR} RECAPPED`}
                   {themeId === 'demonslayer' && <span className="highlight block mt-2">WARRIOR</span>}
               </h1>
               <div className="sub mt-8 px-4 py-2 border rounded-full text-xs uppercase tracking-widest text-center">
                   {data.oneLineSummary || "The Journey Continues"}
               </div>
           </div>
       )}
    </div>
  );

  // 2. Evolution Slide
  slides.push(
    <div key="evolution" className="slide flex flex-col w-[380px] h-[650px] p-8 shrink-0">
        <Header theme={themeId} title="Evolution" number="01" />
        
        {themeId === 'spotify' ? (
            <div className="flex flex-col h-full relative z-10 pt-2 pb-2">
                <div className="w-full flex-1 bg-[#282828] mb-4 p-6 shadow-lg flex flex-col justify-center items-center text-center min-h-0 rounded-md">
                    <div className="text-[#b3b3b3] text-[10px] uppercase tracking-widest mb-2">Previous Release</div>
                    <div className="text-sm font-bold text-white mb-1 line-clamp-5">"{data.evolution?.from}"</div>
                    <div className="text-[#1DB954] text-[10px] mt-2">1,234,567 streams</div>
                </div>
                
                <div className="flex justify-center mb-4 shrink-0">
                    <div className="text-[#b3b3b3] text-[10px] uppercase tracking-widest">REMASTERED IN {CURRENT_YEAR}</div>
                </div>
                
                <div className="w-full flex-1 bg-gradient-to-br from-[#1DB954] to-[#1ed760] p-6 shadow-lg flex flex-col justify-center items-center text-center relative overflow-hidden min-h-0 rounded-md">
                    <div className="absolute top-2 right-2 bg-black/20 text-white text-[10px] px-2 py-1 rounded font-bold">NEW</div>
                    <div className="text-black/60 text-[10px] uppercase tracking-widest mb-2">Latest Drop</div>
                    <div className="text-lg font-black text-white mb-1 line-clamp-6">"{data.evolution?.to}"</div>
                    <div className="text-white/80 text-[10px] mt-2">Viral Hit</div>
                </div>
            </div>
        ) : themeId === 'swiss' ? (
            <div className="flex flex-col h-full relative z-10">
                <div className="grid-bg"></div>
                
                <div className="flex-1 flex flex-col gap-4 relative z-10 min-h-0">
                    <div className="flex-1 flex flex-col min-h-0">
                        <div className="text-xs font-bold uppercase tracking-widest mb-2 text-[#ff3b30] shrink-0">Phase I</div>
                        <div className="text-xl font-black leading-tight mb-2 overflow-y-auto flex-1 custom-scrollbar">
                            "{data.evolution?.from}"
                        </div>
                    </div>
                    
                    <div className="h-px bg-black w-full shrink-0"></div>
                    
                    <div className="flex-1 flex flex-col min-h-0">
                        <div className="text-xs font-bold uppercase tracking-widest mb-2 text-[#ff3b30] shrink-0">Phase II</div>
                        <div className="text-xl font-black leading-tight overflow-y-auto flex-1 custom-scrollbar">
                            "{data.evolution?.to}"
                        </div>
                    </div>
                </div>
            </div>
        ) : themeId === 'friends' ? (
            <div className="flex flex-col h-full relative z-10 p-4">
                
                <div className="flex-1 flex flex-col justify-center gap-3 relative z-10">
                    <div className="polaroid transform rotate-[-2deg]">
                        <div className="text-xs font-bold mb-1 text-gray-500 uppercase tracking-widest">Season 1</div>
                        <div className="text-base leading-tight">
                            "{data.evolution?.from}"
                        </div>
                    </div>
                    
                    <div className="text-center text-xl">⬇</div>
                    
                    <div className="polaroid transform rotate-[2deg]">
                        <div className="text-xs font-bold mb-1 text-gray-500 uppercase tracking-widest">Season 10</div>
                        <div className="text-base leading-tight">
                            "{data.evolution?.to}"
                        </div>
                    </div>
                </div>
            </div>
        ) : themeId === 'aesthetic' ? (
            <div className="flex flex-col h-full relative z-10">
                <div className="flex-1 flex flex-col gap-2 relative z-10 min-h-0">
                    <div className="item flex-col items-start bg-white/60 border-none shadow-sm flex-1 min-h-0 overflow-hidden">
                        <div className="subtitle mb-1 shrink-0">THEN</div>
                        <div className="font-['Cormorant_Garamond'] text-lg italic leading-relaxed overflow-y-auto custom-scrollbar pr-1">
                            "{data.evolution?.from}"
                        </div>
                    </div>
                    
                    <div className="text-center text-xl text-[#f06292] shrink-0">🌸</div>
                    
                    <div className="item flex-col items-start bg-white border-2 border-[#f8bbd0] shadow-md transform rotate-1 flex-1 min-h-0 overflow-hidden">
                        <div className="subtitle mb-1 shrink-0">NOW</div>
                        <div className="font-['Cormorant_Garamond'] text-xl font-bold leading-relaxed text-[#880e4f] overflow-y-auto custom-scrollbar pr-1">
                            "{data.evolution?.to}"
                        </div>
                    </div>
                </div>
            </div>
        ) : themeId === 'pokemon' ? (
            <div className="flex flex-col h-full relative z-10">
                <div className="screen-glare"></div>
                <div className="flex-1 flex flex-col gap-4">
                    <div className="bg-white border-2 border-[#2d2d2d] p-2 shadow-[2px_2px_0_rgba(0,0,0,0.2)] flex-1 flex flex-col">
                        <div className="text-[10px] font-bold uppercase mb-1 text-[#2d2d2d]">Basic Stage</div>
                        <div className="flex items-center gap-2 mb-2">
                            <div className="w-8 h-8 bg-[#2d2d2d] rounded-full"></div>
                            <div className="h-2 bg-[#2d2d2d] flex-1 rounded-full"></div>
                        </div>
                        <div className="text-xs leading-tight flex-1 overflow-y-auto custom-scrollbar">
                            "{data.evolution?.from}"
                        </div>
                    </div>
                    
                    <div className="text-center text-xs font-bold animate-pulse">
                        What? {data.username || "You"} is evolving!
                    </div>
                    
                    <div className="bg-[#8bac0f] border-2 border-[#0f380f] p-2 shadow-[2px_2px_0_rgba(0,0,0,0.2)] flex-1 flex flex-col">
                        <div className="text-[10px] font-bold uppercase mb-1 text-[#0f380f]">Stage 2</div>
                        <div className="flex items-center gap-2 mb-2">
                            <div className="w-10 h-10 bg-[#0f380f] rounded-full"></div>
                            <div className="h-3 bg-[#0f380f] flex-1 rounded-full"></div>
                        </div>
                        <div className="text-xs font-bold leading-tight flex-1 overflow-y-auto custom-scrollbar text-[#0f380f]">
                            "{data.evolution?.to}"
                        </div>
                    </div>
                </div>
            </div>
        ) : themeId === 'shinchan' ? (
            <div className="flex flex-col h-full relative z-10 p-2">
                <div className="flex-1 flex flex-col gap-4">
                    <div className="bg-white border-4 border-[#333] p-4 rounded-[20px] shadow-[6px_6px_0_#4ecdc4] transform rotate-1 flex-1 flex flex-col">
                        <div className="text-xl text-[#ff6b6b] mb-2 font-bold">Before...</div>
                        <div className="text-lg leading-tight flex-1 overflow-y-auto custom-scrollbar">
                            "{data.evolution?.from}"
                        </div>
                        <div className="text-right text-2xl">👶</div>
                    </div>
                    
                    <div className="text-center text-4xl animate-bounce">⬇</div>
                    
                    <div className="bg-white border-4 border-[#333] p-4 rounded-[20px] shadow-[6px_6px_0_#ff6b6b] transform rotate(-1deg) flex-1 flex flex-col">
                        <div className="text-xl text-[#4ecdc4] mb-2 font-bold">After!</div>
                        <div className="text-lg font-bold leading-tight flex-1 overflow-y-auto custom-scrollbar">
                            "{data.evolution?.to}"
                        </div>
                        <div className="text-right text-2xl">😎</div>
                    </div>
                </div>
            </div>

        ) : themeId === 'glassmorphism' ? (
            <div className="flex flex-col h-full justify-center items-center relative z-10">
                <div className="orb w-48 h-48 bg-indigo-600 top-20 right-[-20px]"></div>
                <div className="orb w-48 h-48 bg-cyan-500 bottom-20 left-[-20px]"></div>
                
                <div className="text-center mb-8 relative z-10">
                    <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-blue-200">Evolution</h2>
                    <div className="text-xs uppercase tracking-[0.2em] text-blue-200/70">Growth Journey</div>
                </div>
                
                <div className="flex flex-col gap-4 w-full relative z-10">
                    <div className="glass-card p-6 relative overflow-hidden group">
                        <div className="absolute top-0 left-0 w-1 h-full bg-blue-400/50"></div>
                        <div className="text-xs uppercase tracking-widest text-blue-300 mb-2 font-bold">The Beginning</div>
                        <p className="text-sm leading-relaxed text-white/90">"{data.evolution?.from}"</p>
                    </div>
                    
                    <div className="flex justify-center">
                        <div className="w-8 h-8 rounded-full glass-card flex items-center justify-center text-blue-300 text-lg">↓</div>
                    </div>
                    
                    <div className="glass-card p-6 relative overflow-hidden">
                        <div className="absolute top-0 left-0 w-1 h-full bg-purple-400/50"></div>
                        <div className="text-xs uppercase tracking-widest text-purple-300 mb-2 font-bold">The Result</div>
                        <p className="text-lg font-medium leading-relaxed text-white">"{data.evolution?.to}"</p>
                    </div>
                </div>
            </div>
        ) : themeId === 'neobrutalism' ? (
            <div className="flex flex-col h-full justify-center items-center relative z-10">
                <div className="border-4 border-black bg-[#ccff00] p-4 mb-4 shadow-[8px_8px_0_#000] rotate-1">
                    <h2 className="text-4xl font-black uppercase leading-none">UPGRADE<br/>LOG</h2>
                </div>
                
                <div className="flex flex-col gap-4 w-full">
                    <div className="bg-white border-4 border-black p-4 relative shadow-[4px_4px_0_#000]">
                        <div className="absolute -top-4 -left-2 bg-black text-white text-xs px-2 py-1 font-bold font-mono">V1.0 (OLD)</div>
                        <p className="font-mono text-sm mt-2 line-clamp-4">"{data.evolution?.from}"</p>
                    </div>
                    
                    <div className="text-center">
                        <div className="inline-block bg-black text-white px-4 py-1 font-bold text-xl rotate-[-5deg]">PATCHING...</div>
                    </div>
                    
                    <div className="bg-[#ff00ff] border-4 border-black p-4 relative shadow-[8px_8px_0_#000]">
                        <div className="absolute -top-4 -right-2 bg-black text-white text-xs px-2 py-1 font-bold font-mono">V2.0 (NEW)</div>
                        <p className="font-bold text-sm mt-2 uppercase line-clamp-5">"{data.evolution?.to}"</p>
                    </div>
                </div>
            </div>
        ) : themeId === 'naruto' ? (
            <div className="flex flex-col h-full justify-center items-center relative z-10">
                <div className="text-center mb-8">
                    <h2 className="month-title">GROWTH</h2>
                    <div className="text-[#ff6600] uppercase tracking-widest text-xs font-bold">The Ninja Way</div>
                </div>
                
                <div className="flex flex-col items-center gap-4 w-full">
                    <div className="w-full bg-white/80 border-2 border-black p-4 relative shadow-md">
                        <div className="absolute -top-3 -left-2 bg-[#1a1a1a] text-white text-xs px-2 py-1 font-bold uppercase clip-path-slant">Academy Student</div>
                        <p className="font-bold text-sm mt-2">"{data.evolution?.from}"</p>
                    </div>
                    
                    <div className="text-4xl text-[#ff6600] animate-bounce">⬇</div>
                    
                    <div className="w-full bg-white/80 border-2 border-black p-4 relative shadow-md">
                        <div className="absolute -top-3 -right-2 bg-[#ff6600] text-white text-xs px-2 py-1 font-bold uppercase clip-path-slant">Leader Level</div>
                        <p className="font-bold text-sm mt-2">"{data.evolution?.to}"</p>
                    </div>
                </div>
            </div>
        ) : themeId === 'bollywood' ? (
            <div className="flex flex-col h-full relative z-10 pt-10">
                <div className="text-center mb-8">
                    <h2 className="month-title">THE SCRIPT</h2>
                    <div className="text-[#ffd700] uppercase tracking-widest text-xs">Character Arc</div>
                </div>
                
                <div className="flex-1 flex flex-col gap-4">
                    <div className="bg-black/40 p-4 border-l-4 border-[#d32f2f] relative">
                        <div className="absolute -top-3 -left-2 bg-[#d32f2f] text-white text-xs px-2 py-1 font-bold uppercase">Interval</div>
                        <p className="font-['Poppins'] text-sm italic opacity-90 mt-2">"{data.evolution?.from}"</p>
                    </div>
                    
                    <div className="text-center text-2xl text-[#ffd700]">⬇</div>
                    
                    <div className="bg-black/40 p-4 border-r-4 border-[#ffd700] text-right relative">
                        <div className="absolute -top-3 -right-2 bg-[#ffd700] text-[#4a004a] text-xs px-2 py-1 font-bold uppercase">Climax</div>
                        <p className="font-['Poppins'] text-sm font-bold mt-2">"{data.evolution?.to}"</p>
                    </div>
                </div>
            </div>
        ) : themeId === 'jjk' ? (
            <div className="flex flex-col h-full justify-center items-center relative z-10">
                <div className="text-center mb-4">
                    <h2 className="text-3xl font-black text-white mb-1 tracking-tighter">GRADE REPORT</h2>
                    <div className="text-[#8a2be2] uppercase tracking-widest text-xs font-bold">Sorcerer Evaluation</div>
                </div>
                
                <div className="flex flex-col items-center gap-4 w-full px-4">
                    <div className="w-full bg-[#1a1a1a] border border-[#333] p-4 relative">
                        <div className="absolute -top-3 -left-2 bg-[#333] text-gray-300 text-xs px-2 py-1 font-bold uppercase">Previous Grade</div>
                        <p className="font-mono text-sm mt-2 text-gray-400 line-clamp-5">"{data.evolution?.from}"</p>
                    </div>
                    
                    <div className="text-2xl text-[#8a2be2] animate-pulse">⬇</div>
                    
                    <div className="w-full bg-[#1a1a1a] border border-[#8a2be2] p-4 relative shadow-[0_0_15px_rgba(138,43,226,0.2)]">
                        <div className="absolute -top-3 -right-2 bg-[#8a2be2] text-white text-xs px-2 py-1 font-bold uppercase">Current Grade</div>
                        <p className="font-mono text-sm font-bold mt-2 text-white line-clamp-6">"{data.evolution?.to}"</p>
                    </div>
                </div>
            </div>
        ) : themeId === 'harrypotter' ? (
            <div className="flex flex-col h-full relative z-10 pt-10">
                <div className="text-center mb-8">
                    <h2 className="font-['Cinzel_Decorative'] text-2xl text-[#740001]">THE PROPHECY</h2>
                    <div className="text-[#d3a625] uppercase tracking-widest text-xs font-bold">Character Arc</div>
                </div>
                
                <div className="flex-1 flex flex-col gap-4">
                    <div className="bg-[#f8e7be] p-4 border-l-4 border-[#740001] relative shadow-md">
                        <div className="absolute -top-3 -left-2 bg-[#740001] text-[#f8e7be] text-xs px-2 py-1 font-bold uppercase">Chapter 1</div>
                        <p className="font-['Cinzel'] text-sm italic opacity-90 mt-2 text-[#2c1810]">"{data.evolution?.from}"</p>
                    </div>
                    
                    <div className="text-center text-2xl text-[#d3a625]">⚡</div>
                    
                    <div className="bg-[#f8e7be] p-4 border-r-4 border-[#d3a625] text-right relative shadow-md">
                        <div className="absolute -top-3 -right-2 bg-[#d3a625] text-[#2c1810] text-xs px-2 py-1 font-bold uppercase">Epilogue</div>
                        <p className="font-['Cinzel'] text-sm font-bold mt-2 text-[#2c1810]">"{data.evolution?.to}"</p>
                    </div>
                </div>
            </div>
        ) : themeId === 'sololeveling' || themeId === 'hunter' ? (
            <div className="flex flex-col h-full justify-center">
                <div className="text-center mb-8">
                    <div className="text-[#00a8ff] text-sm tracking-widest uppercase mb-2">Rank Evaluation</div>
                    <div className="text-4xl font-black italic text-white">RE-AWAKENING</div>
                </div>
                <div className="flex flex-col gap-2 items-center">
                    <div className="w-32 h-32 border-2 border-gray-600 rounded-full flex items-center justify-center bg-black/50 text-gray-500 text-4xl font-black">
                        E
                    </div>
                    <div className="h-16 w-1 bg-[#00a8ff] shadow-[0_0_10px_#00a8ff]"></div>
                    <div className="w-40 h-40 border-4 border-[#00a8ff] rounded-full flex items-center justify-center bg-[#00a8ff]/20 text-white text-6xl font-black shadow-[0_0_30px_rgba(0,168,255,0.4)] animate-pulse">
                        S
                    </div>
                </div>
                <div className="mt-8 text-center px-4">
                    <p className="text-sm text-gray-300 italic">"{data.evolution?.to || 'The Transformation'}"</p>
                </div>
            </div>
        ) : (
            <>
                <div className="mb-6 shrink-0">
                    <h2 className="month-title text-3xl">Arc<br/>Shift</h2>
                    <div className="subtitle">Character Development</div>
                </div>
                <div className="flex flex-col gap-4 mt-4 flex-1 min-h-0">
                    <div className="comparison-box p-4 border rounded flex-1 min-h-0 flex flex-col relative group">
                        <div className="text-xs uppercase opacity-70 mb-2 font-bold shrink-0">Start of {CURRENT_YEAR}</div>
                        <p className="text-sm leading-relaxed font-medium line-clamp-4">{data.evolution?.from || 'The Beginning'}</p>
                    </div>
                    <div className="text-center text-xl opacity-50 shrink-0">⬇</div>
                    <div className="comparison-box p-4 border rounded flex-1 min-h-0 flex flex-col">
                        <div className="text-xs uppercase opacity-70 mb-2 font-bold shrink-0">End of {CURRENT_YEAR}</div>
                        <p className="text-sm leading-relaxed font-bold line-clamp-4">{data.evolution?.to || 'The Transformation'}</p>
                    </div>
                </div>
            </>
        )}
    </div>
  );

  // 2b. Wins / Highlights: the year's proudest moments, in each theme's own list style.
  const WINS_TITLES: Partial<Record<ThemeId, [string, string]>> = {
    sololeveling: ['Quests Cleared', 'Achievements'],
    hunter: ['Quests Cleared', 'Achievements'],
    spotify: ['Top Tracks', 'Your year on repeat'],
    naruto: ['Missions Complete', 'Ninja way'],
    onepiece: ['Treasures Found', 'Along the voyage'],
    pokemon: ['Badges Earned', 'Trainer card'],
    harrypotter: ['House Points', 'Earned this year'],
    bollywood: ['Hit Songs', 'Chartbusters'],
    friends: ['The One With the Wins', 'Highlights'],
    jjk: ['Grade Ups', 'Milestones'],
    demonslayer: ['Forms Mastered', 'Milestones'],
    suits: ['Cases Closed', 'Highlights'],
    shinchan: ['Yay Moments', 'Highlights'],
    aesthetic: ['Little Wins', 'Soft highlights'],
    webslinger: ['Heroic Feats!', 'Collected in this issue'],
    doomsday: ['Missions Logged', 'Field report'],
  };
  const [winsTitle, winsSub] = WINS_TITLES[themeId] ?? ['Proud Moments', 'This year'];
  if (fullData.biggestWins && fullData.biggestWins.length > 0) {
    chunkList(fullData.biggestWins).forEach((winChunk, pageIdx) => {
      slides.push(
        <div key={`wins-${pageIdx}`} className="slide flex flex-col w-[380px] h-[650px] p-8 shrink-0 relative">
          <Header theme={themeId} title="Highlights" number={slideNumber(slides.length)} />
          <div className="mb-4 shrink-0">
            <h2 className="month-title text-3xl leading-tight">{winsTitle}{pageIdx > 0 ? ' (cont.)' : ''}</h2>
            <div className="subtitle opacity-70">{winsSub}</div>
          </div>
          <div className="flex-1 min-h-0">
            <RenderList items={winChunk} icon={icons.buff} theme={themeId} />
          </div>
        </div>
      );
    });
  }

  // 3. Timeline Slides
  const safeTimeline = data.timeline && data.timeline.length > 0 ? data.timeline : [
      { period: 'Jan - Mar', title: 'The Start', points: data.coreThemes?.slice(0,2) || ['Started the journey'] },
      { period: 'Apr - Jun', title: 'Building', points: data.biggestWins?.slice(0,2) || ['Kept going'] }
  ];

  // Long periods are split across slides ("(cont.)"); short ones share a slide.
  const timelinePages = paginateTimeline(safeTimeline);
  for (let i = 0; i < timelinePages.length; i++) {
    const [p1, p2] = timelinePages[i];
    slides.push(
        <div key={`timeline-${i}`} className="slide flex flex-col w-[380px] h-[650px] p-8 shrink-0 relative">
            <Header theme={themeId} title="Timeline" number={slideNumber(slides.length)} />
            
            {/* Dashed Line for One Piece */}
            {themeId === 'onepiece' && (
                <div className="absolute left-8 top-24 bottom-8 w-1 border-l-2 border-dashed border-[#5d4037] opacity-50 z-0"></div>
            )}
            
            {/* Chakra Line for Naruto */}
            {themeId === 'naruto' && (
                <div className="absolute left-8 top-24 bottom-8 w-1 bg-[#ff6600] opacity-30 z-0 shadow-[0_0_5px_#ff6600]"></div>
            )}
            
            {/* Cursed Energy Line for JJK */}
            {themeId === 'jjk' && (
                <div className="absolute left-8 top-24 bottom-8 w-1 bg-[#8a2be2] opacity-50 z-0 shadow-[0_0_10px_#8a2be2]"></div>
            )}

            {themeId === 'spotify' ? (
                <div className="relative z-10 flex flex-col gap-4 h-full justify-center min-h-0">
                    {p1 && (
                        <div className="flex-1 flex flex-col min-h-0">
                            <div className="text-[#b3b3b3] text-xs font-bold uppercase mb-1 shrink-0">{p1.period}</div>
                            <div className="text-xl font-bold text-white mb-2 shrink-0">{p1.title}</div>
                            <div className="overflow-y-auto flex-1 pr-1 custom-scrollbar">
                                <RenderList items={p1.points} icon={icons.bullet} theme={themeId} />
                            </div>
                        </div>
                    )}
                    {p2 && (
                        <div className="flex-1 flex flex-col min-h-0">
                            <div className="text-[#b3b3b3] text-xs font-bold uppercase mb-1 shrink-0">{p2.period}</div>
                            <div className="text-xl font-bold text-white mb-2 shrink-0">{p2.title}</div>
                            <div className="overflow-y-auto flex-1 pr-1 custom-scrollbar">
                                <RenderList items={p2.points} icon={icons.bullet} theme={themeId} />
                            </div>
                        </div>
                    )}
                </div>
            ) : themeId === 'friends' ? (
                <div className="flex flex-col h-full relative z-10 p-4">
                    
                    <div className="flex-1 flex flex-col gap-4 relative z-10">
                        {p1 && (
                            <div className="episode">
                                <div className="text-2xl">☕</div>
                                <div className="flex-1">
                                    <div className="text-xs font-bold uppercase text-gray-500 mb-1">{p1.period}</div>
                                    <div className="font-bold text-lg leading-tight mb-2">{p1.title}</div>
                                    <ul className="text-xs space-y-1">
                                        {p1.points.map((point, idx) => (
                                            <li key={idx}>• {point}</li>
                                        ))}
                                    </ul>
                                </div>
                            </div>
                        )}
                        
                        {p2 && (
                            <div className="episode">
                                <div className="text-2xl">🦞</div>
                                <div className="flex-1">
                                    <div className="text-xs font-bold uppercase text-gray-500 mb-1">{p2.period}</div>
                                    <div className="font-bold text-lg leading-tight mb-2">{p2.title}</div>
                                    <ul className="text-xs space-y-1">
                                        {p2.points.map((point, idx) => (
                                            <li key={idx}>• {point}</li>
                                        ))}
                                    </ul>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

            ) : themeId === 'harrypotter' ? (
                <div className="flex flex-col h-full relative z-10 p-4">
                    <div className="flex-1 flex flex-col gap-6 relative z-10">
                        {p1 && (
                            <div className="item flex-col items-start relative">
                                <div className="absolute -left-3 top-0 text-2xl">📜</div>
                                <div className="text-xs font-bold uppercase text-[#740001] mb-1 tracking-widest">{p1.period}</div>
                                <div className="font-['Cinzel'] text-xl font-bold text-[#2c1810] mb-2 border-b border-[#d3a625] pb-1 w-full">{p1.title}</div>
                                <ul className="space-y-2 w-full">
                                    {p1.points.map((point, idx) => (
                                        <li key={idx} className="flex items-start gap-2 text-sm text-[#2c1810]">
                                            <span className="text-[#740001] mt-1">✦</span>
                                            <span>{point}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}
                        
                        {p2 && (
                            <div className="item flex-col items-start relative">
                                <div className="absolute -left-3 top-0 text-2xl">🔮</div>
                                <div className="text-xs font-bold uppercase text-[#740001] mb-1 tracking-widest">{p2.period}</div>
                                <div className="font-['Cinzel'] text-xl font-bold text-[#2c1810] mb-2 border-b border-[#d3a625] pb-1 w-full">{p2.title}</div>
                                <ul className="space-y-2 w-full">
                                    {p2.points.map((point, idx) => (
                                        <li key={idx} className="flex items-start gap-2 text-sm text-[#2c1810]">
                                            <span className="text-[#740001] mt-1">✦</span>
                                            <span>{point}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </div>
                </div>
            ) : themeId === 'aesthetic' ? (
                <div className="flex flex-col h-full relative z-10">
                    <div className="flex-1 flex flex-col gap-6 relative z-10">
                        {p1 && (
                            <div className="item flex-col items-start bg-white/80 border-none shadow-sm relative overflow-visible">
                                <div className="absolute -top-3 -left-3 text-2xl transform -rotate-12">🎀</div>
                                <div className="subtitle mb-1 text-[#f06292]">{p1.period}</div>
                                <div className="font-['Cormorant_Garamond'] text-xl font-bold text-[#880e4f] mb-2">{p1.title}</div>
                                <ul className="space-y-2 w-full">
                                    {p1.points.map((point, idx) => (
                                        <li key={idx} className="flex items-start gap-2 text-sm text-[#4a4a4a]">
                                            <span className="text-[#f48fb1] mt-1">♥</span>
                                            <span className="font-['Playfair_Display']">{point}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}
                        
                        {p2 && (
                            <div className="item flex-col items-start bg-white border-2 border-[#f8bbd0] shadow-md transform rotate-1 relative overflow-visible">
                                <div className="absolute -right-2 -top-4 w-24 h-8 bg-[#f8bbd0]/30 transform rotate-3"></div>
                                <div className="subtitle mb-1 text-[#f06292]">{p2.period}</div>
                                <div className="font-['Cormorant_Garamond'] text-xl font-bold text-[#880e4f] mb-2">{p2.title}</div>
                                <ul className="space-y-2 w-full">
                                    {p2.points.map((point, idx) => (
                                        <li key={idx} className="flex items-start gap-2 text-sm text-[#4a4a4a]">
                                            <span className="text-[#f48fb1] mt-1">♥</span>
                                            <span className="font-['Playfair_Display']">{point}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </div>
                </div>
            ) : themeId === 'swiss' ? (
                <div className="flex flex-col h-full relative z-10">
                    <div className="grid-bg"></div>
                    
                    <div className="flex-1 flex flex-col gap-4 relative z-10 min-h-0">
                        {p1 && (
                            <div className="flex-1 flex flex-col min-h-0">
                                <div className="flex items-baseline gap-4 mb-2 border-b-2 border-black pb-2 shrink-0">
                                    <span className="text-3xl font-black text-[#ff3b30]">{p1.period.split(' ')[0]}</span>
                                    <span className="text-xl font-bold uppercase leading-none">{p1.title}</span>
                                </div>
                                <ul className="space-y-2 overflow-y-auto flex-1 custom-scrollbar pr-2">
                                    {p1.points.map((point, idx) => (
                                        <li key={idx} className="text-sm font-bold leading-tight flex gap-3">
                                            <span className="text-[#ff3b30] shrink-0">■</span>
                                            <span>{point}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}
                        
                        {p2 && (
                            <div className="flex-1 flex flex-col min-h-0">
                                <div className="flex items-baseline gap-4 mb-2 border-b-2 border-black pb-2 shrink-0">
                                    <span className="text-3xl font-black text-[#ff3b30]">{p2.period.split(' ')[0]}</span>
                                    <span className="text-xl font-bold uppercase leading-none">{p2.title}</span>
                                </div>
                                <ul className="space-y-2 overflow-y-auto flex-1 custom-scrollbar pr-2">
                                    {p2.points.map((point, idx) => (
                                        <li key={idx} className="text-sm font-bold leading-tight flex gap-3">
                                            <span className="text-[#ff3b30] shrink-0">■</span>
                                            <span>{point}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </div>
                </div>
            ) : themeId === 'glassmorphism' ? (
                <div className="relative z-10 flex flex-col gap-6 h-full justify-center">
                    <div className="orb w-64 h-64 bg-purple-900/50 top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2"></div>
                    
                    {p1 && (
                        <div className="glass-card p-6 relative">
                            <div className="absolute -left-3 top-6 w-6 h-6 rounded-full bg-blue-500 border-4 border-[#1a1a2e] shadow-[0_0_10px_#3b82f6]"></div>
                            <div className="text-xs font-bold text-blue-300 uppercase tracking-widest mb-1">{p1.period}</div>
                            <h2 className="text-xl font-bold text-white mb-3">{p1.title}</h2>
                            <ul className="space-y-2">
                                {p1.points.map((point, idx) => (
                                    <li key={idx} className="text-sm text-white/80 flex items-start gap-2">
                                        <span className="text-blue-400 mt-1">●</span>
                                        {point}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                    
                    {p2 && (
                        <div className="glass-card p-6 relative">
                            <div className="absolute -left-3 top-6 w-6 h-6 rounded-full bg-purple-500 border-4 border-[#1a1a2e] shadow-[0_0_10px_#a855f7]"></div>
                            <div className="text-xs font-bold text-purple-300 uppercase tracking-widest mb-1">{p2.period}</div>
                            <h2 className="text-xl font-bold text-white mb-3">{p2.title}</h2>
                            <ul className="space-y-2">
                                {p2.points.map((point, idx) => (
                                    <li key={idx} className="text-sm text-white/80 flex items-start gap-2">
                                        <span className="text-purple-400 mt-1">●</span>
                                        {point}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                </div>
            ) : themeId === 'neobrutalism' ? (
                <div className="relative z-10 flex flex-col gap-8 h-full justify-center">
                    {p1 && (
                        <div className="bg-white border-4 border-black p-4 shadow-[8px_8px_0_#000]">
                            <div className="bg-black text-white inline-block px-2 py-1 font-bold text-xs mb-2">{p1.period}</div>
                            <h2 className="text-2xl font-black uppercase mb-2 leading-none">{p1.title}</h2>
                            <ul className="list-none space-y-2">
                                {p1.points.map((point, idx) => (
                                    <li key={idx} className="font-mono text-sm flex items-start">
                                        <span className="mr-2 font-bold text-[#ff00ff]">&gt;</span>
                                        {point}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                    {p2 && (
                        <div className="bg-[#00ffff] border-4 border-black p-4 shadow-[8px_8px_0_#000]">
                            <div className="bg-black text-white inline-block px-2 py-1 font-bold text-xs mb-2">{p2.period}</div>
                            <h2 className="text-2xl font-black uppercase mb-2 leading-none">{p2.title}</h2>
                            <ul className="list-none space-y-2">
                                {p2.points.map((point, idx) => (
                                    <li key={idx} className="font-mono text-sm flex items-start">
                                        <span className="mr-2 font-bold text-black">&gt;</span>
                                        {point}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                </div>
            ) : themeId === 'pokemon' ? (
                <div className="relative z-10 flex flex-col gap-8 h-full justify-center pl-8">
                    {p1 && (
                        <div className="bg-white border-2 border-[#2d2d2d] p-2 shadow-[2px_2px_0_rgba(0,0,0,0.2)] relative">
                            <div className="absolute -left-10 top-1/2 transform -translate-y-1/2 w-4 h-4 bg-[#2d2d2d] rounded-full border-2 border-white z-10"></div>
                            <div className="text-[10px] font-bold uppercase mb-1 text-[#2d2d2d] bg-[#e5e5e5] inline-block px-1">{p1.period}</div>
                            <h2 className="text-sm font-bold uppercase mb-2 text-[#0f380f]">{p1.title}</h2>
                            <ul className="space-y-1">
                                {p1.points.map((point, idx) => (
                                    <li key={idx} className="text-xs font-bold flex items-start gap-2">
                                        <span className="text-[#2d2d2d]">▶</span>
                                        {point}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                    
                    {p2 && (
                        <div className="bg-white border-2 border-[#2d2d2d] p-2 shadow-[2px_2px_0_rgba(0,0,0,0.2)] relative">
                            <div className="absolute -left-10 top-1/2 transform -translate-y-1/2 w-4 h-4 bg-[#2d2d2d] rounded-full border-2 border-white z-10"></div>
                            <div className="text-[10px] font-bold uppercase mb-1 text-[#2d2d2d] bg-[#e5e5e5] inline-block px-1">{p2.period}</div>
                            <h2 className="text-sm font-bold uppercase mb-2 text-[#0f380f]">{p2.title}</h2>
                            <ul className="space-y-1">
                                {p2.points.map((point, idx) => (
                                    <li key={idx} className="text-xs font-bold flex items-start gap-2">
                                        <span className="text-[#2d2d2d]">▶</span>
                                        {point}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                </div>
            ) : (
            <div className="relative z-10 flex flex-col gap-8 h-full justify-center">
                {p1 && (
                    <div className={`${themeId === 'onepiece' || themeId === 'naruto' || themeId === 'jjk' ? 'pl-8' : ''}`}>
                        <div className="mb-2">
                            <h2 className="month-title text-2xl">{p1.period}</h2>
                            <div className="subtitle opacity-70">{p1.title}</div>
                        </div>
                        <RenderList items={p1.points} icon={icons.bullet} theme={themeId} />
                    </div>
                )}
                
                {p2 && (
                    <div className={`${themeId === 'onepiece' || themeId === 'naruto' || themeId === 'jjk' ? 'pl-8' : ''}`}>
                        <div className="mb-2">
                            <h2 className="month-title text-2xl">{p2.period}</h2>
                            <div className="subtitle opacity-70">{p2.title}</div>
                        </div>
                        <RenderList items={p2.points} icon={icons.bullet} theme={themeId} />
                    </div>
                )}
            </div>
            )}
        </div>
    );
  }

  // 4. Boss Fights (Struggles)
  if (fullData.biggestStruggles && fullData.biggestStruggles.length > 0) {
    chunkList(fullData.biggestStruggles).forEach((struggleChunk, pageIdx) => {
      const data = { ...fullData, biggestStruggles: struggleChunk };
      slides.push(
        <div key={`struggles-${pageIdx}`} className="slide flex flex-col w-[380px] h-[650px] p-8 shrink-0">
            <Header theme={themeId} title="Challenges" number={slideNumber(slides.length)} />
            
            {themeId === 'spotify' ? (
                <div className="flex flex-col h-full relative z-10 pt-2">
                    <div className="flex items-center gap-4 mb-4 shrink-0">
                        <div className="w-24 h-24 bg-gradient-to-br from-red-900 to-black shadow-lg flex items-center justify-center text-3xl shrink-0">
                            🎸
                        </div>
                        <div>
                            <div className="text-xs font-bold text-white uppercase">Public Playlist</div>
                            <h1 className="text-3xl font-black text-white mb-1">Heavy Rotation</h1>
                            <div className="text-[#b3b3b3] text-xs">Hardest tracks of the year</div>
                        </div>
                    </div>
                    
                    <div className="flex-1 flex flex-col gap-2 min-h-0 overflow-y-auto pr-1 custom-scrollbar">
                        {data.biggestStruggles.map((s, i) => (
                            <div key={i} className="flex items-center gap-3 p-2 hover:bg-white/10 rounded group shrink-0">
                                <div className="text-[#b3b3b3] w-6 text-center group-hover:hidden">{i+1}</div>
                                <div className="text-white w-6 text-center hidden group-hover:block">▶</div>
                                <div className="flex-1 min-w-0">
                                    <div className="text-white font-bold truncate">{s}</div>
                                    <div className="text-[#b3b3b3] text-xs">Explicit • 3:45</div>
                                </div>
                                <div className="text-[#1DB954]">✔</div>
                            </div>
                        ))}
                    </div>
                </div>
            ) : themeId === 'friends' ? (
                <div className="flex flex-col h-full relative z-10 p-4">
                    
                    <div className="flex-1 flex flex-col gap-4 relative z-10">
                        {data.biggestStruggles.map((s, i) => (
                            <div key={i} className="episode" style={{transform: `rotate(${i % 2 === 0 ? '-1deg' : '1deg'})`}}>
                                <div className="text-2xl font-bold text-red-500">
                                    {i+1}.
                                </div>
                                <div className="flex-1 font-bold text-lg leading-tight">
                                    {s}
                                </div>
                                <div className="text-xl">🦖</div>
                            </div>
                        ))}
                    </div>
                </div>

            ) : themeId === 'aesthetic' ? (
                <div className="flex flex-col h-full relative z-10">
                    <div className="flex-1 flex flex-col gap-6 relative z-10">
                        {data.biggestStruggles.map((s, i) => (
                            <div key={i} className="item flex-col items-start bg-white border-2 border-[#f8bbd0] shadow-md transform rotate-1 relative overflow-visible">
                                <div className="absolute -top-3 -left-3 w-8 h-8 bg-[#f06292] rounded-full flex items-center justify-center text-white font-bold shadow-sm">
                                    {i+1}
                                </div>
                                <div className="font-['Cormorant_Garamond'] text-xl font-bold text-[#880e4f] mt-2">
                                    {s}
                                </div>
                                <div className="absolute -bottom-2 -right-2 text-2xl transform rotate-12">✨</div>
                            </div>
                        ))}
                    </div>
                </div>
            ) : themeId === 'swiss' ? (
                <div className="flex flex-col h-full relative z-10">
                    <div className="grid-bg"></div>
                    
                    <div className="flex-1 flex flex-col relative z-10 min-h-0 overflow-y-auto custom-scrollbar pr-2">
                        {data.biggestStruggles.map((s, i) => (
                            <div key={i} className="border-t-2 border-black py-4 flex flex-col justify-center shrink-0">
                                <div className="text-[#ff3b30] font-black text-4xl mb-2">0{i+1}</div>
                                <div className="text-xl font-bold leading-tight uppercase">
                                    {s}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            ) : themeId === 'glassmorphism' ? (
                <div className="flex flex-col h-full relative z-10 pt-4">
                    <div className="orb w-56 h-56 bg-red-900/40 top-0 right-0"></div>
                    <div className="text-center mb-8 relative z-10">
                        <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-red-200 to-red-500">Challenges</h2>
                        <div className="text-xs uppercase tracking-[0.2em] text-red-200/70">Obstacles Overcome</div>
                    </div>
                    <div className="flex-1 flex flex-col gap-4 relative z-10">
                        {data.biggestStruggles.map((s, i) => (
                            <div key={i} className="glass-card p-5 flex items-center gap-4 border-l-4 border-l-red-500/50 hover:bg-white/10 transition-colors">
                                <div className="w-10 h-10 rounded-full bg-red-500/20 flex items-center justify-center text-red-300 font-bold border border-red-500/30 shrink-0">
                                    {i+1}
                                </div>
                                <div className="font-medium text-white/90">{s}</div>
                            </div>
                        ))}
                    </div>
                </div>
            ) : themeId === 'neobrutalism' ? (
                <div className="flex flex-col h-full relative z-10 pt-4">
                    <div className="border-4 border-black bg-[#ff00ff] p-4 mb-8 shadow-[8px_8px_0_#000] rotate-[-1deg]">
                        <h2 className="text-4xl font-black uppercase leading-none text-white">BOSS<br/>FIGHTS</h2>
                    </div>
                    <div className="flex-1 flex flex-col gap-6">
                        {data.biggestStruggles.map((s, i) => (
                            <div key={i} className="bg-white border-4 border-black p-4 relative shadow-[4px_4px_0_#000]">
                                <div className="absolute -top-3 -left-3 bg-black text-white w-8 h-8 flex items-center justify-center font-bold font-mono border-2 border-white">
                                    {i+1}
                                </div>
                                <div className="font-bold text-xl text-center uppercase">{s}</div>
                                <div className="absolute -bottom-3 -right-2 bg-[#ccff00] border-4 border-black px-2 py-1 font-bold text-xs uppercase">
                                    DEFEATED
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            ) : themeId === 'pokemon' ? (
                <div className="flex flex-col h-full relative z-10 pt-4">
                    <div className="screen-glare"></div>
                    <div className="text-center mb-6">
                        <h2 className="text-xl font-bold uppercase text-[#2d2d2d]">Wild Encounters</h2>
                    </div>
                    <div className="flex-1 flex flex-col gap-4">
                        {data.biggestStruggles.map((s, i) => (
                            <div key={i} className="bg-white border-2 border-[#2d2d2d] p-3 relative shadow-[3px_3px_0_rgba(0,0,0,0.2)]">
                                <div className="flex items-center gap-2 mb-1">
                                    <div className="text-xs font-bold uppercase text-[#2d2d2d]">Wild {s.split(' ')[0]} appeared!</div>
                                </div>
                                <div className="bg-[#2d2d2d] h-px w-full mb-2"></div>
                                <div className="text-xs font-bold text-[#0f380f] pl-2 border-l-4 border-[#8bac0f]">
                                    {s}
                                </div>
                                <div className="mt-2 flex justify-end gap-2">
                                    <div className="border-2 border-[#2d2d2d] px-2 py-1 text-[10px] font-bold uppercase hover:bg-[#2d2d2d] hover:text-white cursor-pointer">Fight</div>
                                    <div className="border-2 border-[#2d2d2d] px-2 py-1 text-[10px] font-bold uppercase hover:bg-[#2d2d2d] hover:text-white cursor-pointer">Run</div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            ) : themeId === 'harrypotter' ? (
                <div className="flex flex-col h-full relative z-10 pt-4">
                    <div className="text-center mb-8">
                        <h2 className="font-['Cinzel_Decorative'] text-2xl text-[#740001]">DARK ARTS</h2>
                        <div className="text-[#d3a625] uppercase tracking-widest text-xs font-bold">Defeated</div>
                    </div>
                    <div className="flex-1 flex flex-col gap-4">
                        {data.biggestStruggles.map((s, i) => (
                            <div key={i} className="bg-[#f8e7be] border-2 border-[#740001] p-4 relative shadow-md">
                                <div className="absolute -top-3 -left-3 bg-[#740001] text-[#f8e7be] w-8 h-8 flex items-center justify-center rounded-full font-bold border border-[#d3a625]">
                                    {i+1}
                                </div>
                                <div className="font-['Cinzel'] font-bold text-lg text-center pl-4 text-[#2c1810]">{s}</div>
                                <div className="absolute bottom-1 right-2 text-[#740001] font-bold text-[10px] uppercase">
                                    SPELL COMPLETE
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            ) : themeId === 'shinchan' ? (
                <div className="flex flex-col h-full relative z-10 pt-4">
                    <div className="text-center mb-6">
                        <h2 className="text-3xl text-[#333] mb-1">Troubles!</h2>
                        <div className="text-[#ff6b6b] font-bold">Misae is angry! 😠</div>
                    </div>
                    <div className="flex-1 flex flex-col gap-4">
                        {data.biggestStruggles.map((s, i) => (
                            <div key={i} className="bg-white border-4 border-[#333] p-3 relative shadow-[6px_6px_0_rgba(0,0,0,0.1)] rounded-xl transform rotate-1">
                                <div className="absolute -top-3 -left-3 w-8 h-8 bg-[#ff6b6b] border-2 border-[#333] rounded-full flex items-center justify-center text-white font-bold">
                                    {i+1}
                                </div>
                                <div className="font-bold text-lg text-[#333] pl-4">
                                    {s}
                                </div>
                                <div className="absolute -bottom-2 -right-2 text-2xl">🥦</div>
                            </div>
                        ))}
                    </div>
                </div>
            ) : themeId === 'naruto' ? (
                <div className="flex flex-col h-full relative z-10 pt-4">
                    <div className="text-center mb-8">
                        <div className="inline-block border-4 border-red-600 text-red-600 font-black text-4xl p-2 rotate-[-5deg] opacity-80 mb-4">
                            S-RANK
                        </div>
                        <h2 className="month-title text-2xl">MISSIONS</h2>
                    </div>
                    <div className="flex-1 flex flex-col gap-4">
                        {data.biggestStruggles.map((s, i) => (
                            <div key={i} className="bg-[#f4e4bc] border-2 border-black p-4 relative shadow-[4px_4px_0_rgba(0,0,0,1)]">
                                <div className="absolute -top-3 -left-3 bg-red-600 text-white w-8 h-8 flex items-center justify-center rounded-full font-bold border-2 border-black">
                                    {i+1}
                                </div>
                                <div className="font-bold text-lg text-center pl-4">{s}</div>
                                <div className="absolute bottom-1 right-2 text-red-600 font-black text-xs uppercase border border-red-600 px-1 rotate-[-10deg]">
                                    COMPLETED
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            ) : themeId === 'bollywood' ? (
                <div className="flex flex-col h-full relative z-10 pt-10">
                    <div className="text-center mb-8">
                        <h2 className="month-title">VILLAINS</h2>
                        <div className="text-[#ffd700] uppercase tracking-widest text-xs">Dishoom Dishoom!</div>
                    </div>
                    <div className="flex-1 flex flex-col justify-center gap-4">
                        {data.biggestStruggles.map((s, i) => (
                            <div key={i} className="bg-[#d32f2f]/20 border border-[#d32f2f] p-4 relative transform hover:scale-105 transition-transform">
                                <div className="absolute -top-4 -left-4 text-4xl">👊</div>
                                <div className="font-['Poppins'] font-bold text-lg text-center">{s}</div>
                            </div>
                        ))}
                    </div>
                </div>
            ) : themeId === 'jjk' ? (
                <div className="flex flex-col h-full relative z-10 pt-4">
                    <div className="text-center mb-8">
                        <h2 className="text-3xl font-black text-white mb-1 tracking-tighter">CURSES EXORCISED</h2>
                        <div className="text-[#8a2be2] uppercase tracking-widest text-xs font-bold">Special Grade</div>
                    </div>
                    <div className="flex-1 flex flex-col gap-4">
                        {data.biggestStruggles.map((s, i) => (
                            <div key={i} className="bg-[#1a1a1a] border border-[#8a2be2] p-4 relative shadow-[0_0_10px_rgba(138,43,226,0.1)]">
                                <div className="absolute -top-3 -left-3 bg-[#8a2be2] text-white w-8 h-8 flex items-center justify-center rounded-full font-bold border border-white">
                                    {i+1}
                                </div>
                                <div className="font-bold text-lg text-center pl-4 text-gray-200">{s}</div>
                                <div className="absolute bottom-1 right-2 text-[#8a2be2] font-black text-[10px] uppercase border border-[#8a2be2] px-1">
                                    EXORCISED
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            ) : ['sololeveling', 'hunter', 'demonslayer'].includes(themeId) ? (
                <div className="flex flex-col h-full items-center justify-center text-center">
                    <div className="text-6xl mb-4">☠️</div>
                    <h2 className="text-3xl font-black text-red-500 mb-2 uppercase tracking-widest">Quest Cleared</h2>
                    <div className="text-sm opacity-70 mb-8 uppercase tracking-widest">Boss Defeated</div>
                    
                    <div className="border-2 border-red-500/50 bg-red-500/10 p-6 rounded w-full relative overflow-hidden">
                        <div className="absolute top-0 right-0 bg-red-500 text-white text-xs font-bold px-2 py-1">SLAIN</div>
                        <div className="text-xl font-bold mb-2">{data.biggestStruggles[0]}</div>
                        {data.biggestStruggles.length > 1 && (
                            <div className="mt-4 pt-4 border-t border-red-500/30 text-sm opacity-80 text-left">
                                <div className="text-xs uppercase mb-2 opacity-50">Minions Defeated:</div>
                                <ul className="list-disc pl-4 space-y-1">
                                    {data.biggestStruggles.slice(1).map((s, i) => <li key={i}>{s}</li>)}
                                </ul>
                            </div>
                        )}
                    </div>
                </div>
            ) : (
                <>
                    <div className="mb-6">
                        <h2 className="month-title text-3xl">Boss<br/>Fights</h2>
                        <div className="subtitle">Obstacles Overcome</div>
                    </div>
                    <div className={`p-4 border ${themeId === 'sololeveling' ? 'border-red-500 bg-red-900/20' : 'border-gray-200 bg-gray-50/10'}`}>
                        <RenderList items={data.biggestStruggles} icon={icons.debuff} theme={themeId} />
                    </div>
                </>
            )}
        </div>
      );
    });
  }

  // 5. Stats
  slides.push(
    <div key="stats" className="slide flex flex-col w-[380px] h-[650px] p-8 shrink-0">
        <Header theme={themeId} title={themeId === 'naruto' ? 'Chakra' : themeId === 'jjk' ? 'Cursed Energy' : "Stats"} number={slideNumber(slides.length)} />
        
        {themeId === 'naruto' ? (
             <div className="mb-2 text-center relative z-10">
                <h2 className="font-['Shojumaru'] text-2xl mb-1">NINJA STATS</h2>
                <div className="text-[#ff6600] uppercase tracking-widest text-xs font-bold">Data Book Entry</div>
            </div>
        ) : themeId === 'jjk' ? (
             <div className="mb-2 text-center relative z-10">
                <h2 className="text-3xl font-black text-white mb-1 tracking-tighter">POWER LEVELS</h2>
                <div className="text-[#8a2be2] uppercase tracking-widest text-xs font-bold">Sorcerer Stats</div>
            </div>
        ) : themeId === 'friends' || themeId === 'aesthetic' || themeId === 'bollywood' || themeId === 'harrypotter' ? null : (
            <div className="mb-2">
                <h2 className="month-title text-3xl">Power<br/>Levels</h2>
                <div className="subtitle">Attributes</div>
            </div>
        )}
        
        {themeId === 'spotify' ? (
            <div className="flex flex-col h-full relative z-10 pt-2">
                <div className="mb-4 shrink-0">
                    <div className="text-xs font-bold text-[#b3b3b3] uppercase tracking-widest mb-1">Audio Analysis</div>
                    <h2 className="text-3xl font-bold text-white">Your Vibe</h2>
                </div>
                
                <div className="flex-1 flex flex-col gap-4 min-h-0 overflow-y-auto pr-1 custom-scrollbar">
                    {(data.stats || []).map((stat, i) => (
                        <div key={i} className="shrink-0">
                            <div className="flex justify-between text-sm font-bold text-white mb-1">
                                <span>{stat.name}</span>
                            </div>
                            <div className="h-1 bg-[#404040] rounded-full overflow-hidden">
                                <div 
                                    className="h-full bg-[#1DB954] rounded-full" 
                                    style={{width: `${stat.value}%`}}
                                ></div>
                            </div>
                        </div>
                    ))}
                </div>
                
                <div className="mt-4 p-3 bg-[#282828] rounded-lg flex items-center gap-4 shrink-0">
                    <div className="w-10 h-10 bg-[#1DB954] rounded flex items-center justify-center text-black font-bold text-lg">
                        #1
                    </div>
                    <div>
                        <div className="text-white font-bold text-sm">Top Genre</div>
                        <div className="text-[#b3b3b3] text-xs">Productivity Core</div>
                    </div>
                </div>
            </div>
        ) : themeId === 'friends' ? (
            <div className="flex flex-col flex-1 min-h-0 relative z-10 p-4">
                
                <div className="flex-1 flex flex-col justify-center gap-2 relative z-10">
                    {(data.stats || []).map((stat, i) => (
                        <div key={i} className="bg-white p-2 rounded shadow-md border border-gray-200 transform rotate-[-1deg]">
                            <div className="flex justify-between items-end mb-1">
                                <span className="font-bold font-['Gloria_Hallelujah']">{stat.name}</span>
                                <span className="font-bold text-purple-600">{stat.value}%</span>
                            </div>
                            <div className="stat-bar-bg">
                                <div 
                                    className="stat-bar-fill" 
                                    style={{width: `${stat.value}%`}}
                                ></div>
                            </div>
                        </div>
                    ))}
                    <div className="text-center mt-4 text-2xl">
                        🍕 ☕ 🛋️
                    </div>
                </div>
            </div>
        ) : themeId === 'aesthetic' ? (
            <div className="flex flex-col h-full relative z-10">
                <div className="flex-1 flex flex-col gap-6 relative z-10">
                    {(data.stats || []).map((stat, i) => (
                        <div key={i} className="item flex-col items-start bg-white/80 border-none shadow-sm relative overflow-visible">
                            <div className="flex justify-between items-end w-full mb-2">
                                <span className="font-['Cormorant_Garamond'] font-bold text-lg text-[#880e4f]">{stat.name}</span>
                                <span className="font-['Playfair_Display'] text-[#f06292]">{stat.value}%</span>
                            </div>
                            <div className="h-3 w-full bg-[#fce4ec] rounded-full overflow-hidden border border-[#f8bbd0]">
                                <div 
                                    className="h-full bg-[#f48fb1] rounded-full" 
                                    style={{width: `${stat.value}%`}}
                                ></div>
                            </div>
                            <div className="absolute -right-2 -top-2 text-lg transform rotate-12">💖</div>
                        </div>
                    ))}
                </div>
            </div>
        ) : themeId === 'pokemon' ? (
            <div className="flex flex-col h-full relative z-10 pt-2">
                <div className="screen-glare"></div>
                <div className="flex-1 flex flex-col gap-4">
                    {(data.stats || []).map((stat, i) => (
                        <div key={i} className="bg-white border-2 border-[#2d2d2d] p-2 shadow-[2px_2px_0_rgba(0,0,0,0.2)]">
                            <div className="flex justify-between items-end mb-1">
                                <span className="text-xs font-bold uppercase text-[#2d2d2d]">{stat.name}</span>
                                <span className="text-xs font-bold text-[#0f380f]">{stat.value}/100</span>
                            </div>
                            <div className="stat-bar-bg">
                                <div 
                                    className="stat-bar-fill" 
                                    style={{width: `${stat.value}%`}}
                                ></div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        ) : themeId === 'harrypotter' ? (
            <div className="flex flex-col h-full relative z-10 pt-2">
                <div className="text-center mb-4 shrink-0">
                    <h2 className="font-['Cinzel_Decorative'] text-xl text-[#740001]">Exam Results</h2>
                    <div className="text-[#d3a625] uppercase tracking-widest text-[10px] font-bold">Performance</div>
                </div>
                <div className="flex-1 flex flex-col gap-2 min-h-0 overflow-y-auto custom-scrollbar pr-1">
                    {(data.stats || []).map((s, i) => (
                        <div key={i} className="bg-[#f8e7be] border border-[#740001] p-2 relative shrink-0">
                            <div className="flex justify-between items-center mb-1">
                                <span className="font-['Cinzel'] font-bold text-sm text-[#2c1810]">{s.name}</span>
                                <span className="font-mono text-[#740001] font-bold text-sm">{s.value}</span>
                            </div>
                            <div className="h-1.5 bg-[#2c1810]/20 rounded-full overflow-hidden border border-[#740001]">
                                <div 
                                    className="h-full bg-[#740001]" 
                                    style={{ width: `${Math.min(100, Math.max(20, parseInt(s.value) || 50))}%` }}
                                />
                            </div>
                        </div>
                    ))}
                </div>
                <div className="mt-4 text-center shrink-0">
                    <div className="inline-block border-2 border-[#740001] p-1 rotate-[-5deg]">
                        <div className="border border-[#740001] px-3 py-1 bg-[#740001] text-[#f8e7be] font-['Cinzel'] font-bold text-sm">
                            OUTSTANDING
                        </div>
                    </div>
                </div>
            </div>
        ) : themeId === 'shinchan' ? (
            <div className="flex flex-col h-full relative z-10 pt-2">
                <div className="flex-1 flex flex-col gap-4">
                    {(data.stats || []).map((stat, i) => (
                        <div key={i} className="bg-white border-3 border-[#333] p-2 shadow-[4px_4px_0_#4ecdc4] rounded-xl mb-2">
                            <div className="flex justify-between items-end mb-1">
                                <span className="text-lg font-bold text-[#333]">{stat.name}</span>
                                <span className="text-lg font-bold text-[#ff6b6b]">{stat.value}</span>
                            </div>
                            <div className="stat-bar-bg">
                                <div 
                                    className="stat-bar-fill" 
                                    style={{width: `${stat.value}%`}}
                                ></div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        ) : themeId === 'swiss' ? (
            <div className="flex flex-col h-full relative z-10">
                <div className="grid-bg"></div>
                
                <div className="flex-1 flex flex-col justify-center gap-3 relative z-10 min-h-0 overflow-y-auto custom-scrollbar pr-2">
                    {(data.stats || []).map((stat, i) => (
                        <div key={i} className="shrink-0">
                            <div className="flex justify-between items-end mb-1">
                                <span className="font-black uppercase text-lg">{stat.name}</span>
                                <span className="font-bold text-[#ff3b30]">{stat.value}%</span>
                            </div>
                            <div className="h-4 w-full border-2 border-black bg-white">
                                <div 
                                    className="h-full bg-[#ff3b30]" 
                                    style={{width: `${stat.value}%`}}
                                ></div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        ) : themeId === 'glassmorphism' ? (
            <div className="flex flex-col h-full relative z-10 pt-4">
                <div className="orb w-64 h-64 bg-blue-600/30 bottom-0 left-0"></div>
                <div className="text-center mb-8 relative z-10">
                    <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-cyan-200 to-blue-500">Stats</h2>
                    <div className="text-xs uppercase tracking-[0.2em] text-cyan-200/70">Performance Metrics</div>
                </div>
                <div className="glass-card p-6 flex flex-col gap-5 relative z-10">
                    {(data.stats || []).map((stat, i) => (
                        <div key={i}>
                            <div className="flex justify-between text-xs font-bold uppercase tracking-wider text-blue-100 mb-2">
                                <span>{stat.name}</span>
                                <span>{stat.value}%</span>
                            </div>
                            <div className="h-2 bg-white/10 rounded-full overflow-hidden backdrop-blur-sm">
                                <div 
                                    className="h-full bg-gradient-to-r from-cyan-400 to-blue-600 rounded-full shadow-[0_0_10px_rgba(6,182,212,0.5)]" 
                                    style={{width: `${stat.value}%`}}
                                ></div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        ) : themeId === 'neobrutalism' ? (
            <div className="flex flex-col h-full relative z-10 pt-4">
                <div className="border-4 border-black bg-[#00ffff] p-4 mb-4 shadow-[8px_8px_0_#000] rotate-1">
                    <h2 className="text-4xl font-black uppercase leading-none">DATA<br/>DUMP</h2>
                </div>
                <div className="flex flex-col gap-3">
                    {(data.stats || []).map((stat, i) => (
                        <div key={i} className="relative">
                            <div className="flex justify-between items-end mb-1">
                                <span className="font-bold uppercase text-xs bg-black text-white px-1">{stat.name}</span>
                                <span className="font-mono font-bold text-xs">{stat.value}%</span>
                            </div>
                            <div className="h-4 w-full border-4 border-black bg-white relative">
                                <div 
                                    className="h-full bg-[#ff00ff] border-r-4 border-black absolute top-0 left-0" 
                                    style={{width: `${stat.value}%`}}
                                ></div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        ) : themeId === 'bollywood' ? (
            <div className="flex flex-col h-full relative z-10 pt-4">
                <div className="text-center mb-4 shrink-0">
                    <h2 className="month-title">BOX OFFICE</h2>
                    <div className="text-[#ffd700] uppercase tracking-widest text-xs">Records Broken</div>
                </div>
                <div className="flex-1 flex flex-col gap-3 min-h-0 overflow-y-auto custom-scrollbar pr-2">
                    {(data.stats || []).map((stat, i) => (
                        <div key={i} className="flex items-center gap-4 shrink-0">
                            <div className="w-12 h-12 rounded-full bg-[#ffd700] flex items-center justify-center text-[#4a004a] font-black text-lg border-4 border-[#d32f2f] shadow-lg shrink-0">
                                {stat.value}cr
                            </div>
                            <div className="flex-1">
                                <div className="text-[#ffd700] text-sm uppercase font-bold mb-1">{stat.name}</div>
                                <div className="h-2 bg-white/20 rounded-full overflow-hidden">
                                    <div className="h-full bg-gradient-to-r from-[#d32f2f] to-[#ffd700]" style={{width: `${stat.value}%`}}></div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

        ) : ['sololeveling', 'hunter', 'jjk', 'demonslayer', 'naruto', 'onepiece'].includes(themeId) ? (
            <div className="flex-1 flex items-center justify-center">
                <RadarChart stats={data.stats || []} color={getThemeColor()} />
            </div>
        ) : (
            <div className="flex flex-col gap-5 mt-8">
                {(data.stats || []).map((stat, i) => (
                    <div key={i}>
                        <div className="flex justify-between text-xs uppercase font-bold mb-1 opacity-80">
                            <span>{stat.name}</span>
                            <span>{stat.value}/100</span>
                        </div>
                        <div className="stat-bar-bg">
                            <div className="stat-bar-fill" style={{width: `${stat.value}%`}}></div>
                        </div>
                    </div>
                ))}
            </div>
        )}
    </div>
  );

  // 6. Obsessions / Mindset
  slides.push(
    <div key="obsessions" className="slide flex flex-col w-[380px] h-[650px] p-8 shrink-0">
        <Header theme={themeId} title="Mindset" number={slideNumber(slides.length)} />
        {['friends', 'aesthetic'].includes(themeId) ? null : (
        <div className="mb-6">
            <h2 className="month-title text-3xl">Deep<br/>Dive</h2>
            <div className="subtitle">Philosophy</div>
        </div>
        )}
        
        {themeId === 'spotify' ? (
            <div className="flex flex-col h-full relative z-10 justify-center items-center text-center p-2">
                <div className="w-full flex-1 bg-gradient-to-b from-[#535353] to-[#121212] p-6 flex flex-col justify-center items-center shadow-2xl mb-4 rounded-lg min-h-0">
                    <div className="text-xl font-bold text-white mb-4 leading-relaxed overflow-y-auto custom-scrollbar max-h-full">
                        "{data.quote}"
                    </div>
                    <div className="text-[#1DB954] font-bold text-xs uppercase tracking-widest shrink-0">
                        — {data.username || "The Artist"}
                    </div>
                </div>
                
                <div className="w-full shrink-0">
                    <div className="flex justify-between items-center px-8 mb-4">
                        <span className="text-[#b3b3b3] text-2xl">↺</span>
                        <span className="text-white text-2xl">⏮</span>
                        <div className="w-14 h-14 bg-white rounded-full flex items-center justify-center text-black text-2xl pl-1">▶</div>
                        <span className="text-white text-2xl">⏭</span>
                        <span className="text-[#1DB954] text-2xl">🔀</span>
                    </div>
                    <div className="text-[#1DB954] text-xs font-bold uppercase tracking-widest">
                        Now Playing on Repeat
                    </div>
                </div>
            </div>
        ) : themeId === 'friends' ? (
            <div className="flex flex-col h-full relative z-10 p-4">
                
                <div className="flex-1 flex flex-col justify-center items-center relative z-10">
                    <div className="bg-black p-6 border-8 border-[#8B4513] rounded-lg shadow-xl transform rotate-1 w-full">
                        <div className="text-white font-['Gloria_Hallelujah'] text-2xl text-center leading-relaxed mb-4">
                            "{data.quote}"
                        </div>
                        <div className="text-right text-yellow-400 font-bold uppercase text-sm">
                            — {data.username || "You"}
                        </div>
                    </div>
                    
                    <div className="mt-8 text-center">
                        <div className="text-4xl mb-2">🛋️</div>
                        <div className="text-sm font-bold uppercase tracking-widest text-gray-600">
                            Coffee House Vibes
                        </div>
                    </div>
                </div>
            </div>
        ) : themeId === 'aesthetic' ? (
            <div className="flex flex-col h-full relative z-10 justify-center items-center text-center p-4">
                <div className="item flex-col items-center bg-white/90 border-2 border-[#f8bbd0] shadow-lg p-8 relative overflow-visible">
                    <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 text-4xl">💌</div>
                    <div className="text-4xl mb-4 text-[#f06292]">❝</div>
                    <p className="font-['Cormorant_Garamond'] text-2xl italic leading-relaxed text-[#880e4f] mb-6">
                        "{data.quote}"
                    </p>
                    <div className="w-12 h-1 bg-[#f48fb1] mx-auto rounded-full mb-4"></div>
                    <div className="font-['Playfair_Display'] text-sm font-bold uppercase tracking-widest text-[#ad1457]">
                        — {data.username || "Darling"}
                    </div>
                    <div className="absolute -bottom-4 -right-4 text-3xl transform rotate-12">🌹</div>
                    <div className="absolute -top-4 -left-4 text-3xl transform -rotate-12">✨</div>
                </div>
            </div>
        ) : themeId === 'pokemon' ? (
            <div className="flex flex-col h-full relative z-10 justify-center items-center text-center p-4">
                <div className="screen-glare"></div>
                <div className="bg-white border-2 border-[#2d2d2d] p-6 shadow-[4px_4px_0_rgba(0,0,0,0.2)] relative w-full">
                    <div className="absolute -top-3 left-4 bg-[#2d2d2d] text-white text-xs px-2 py-1 font-bold uppercase">Trainer Tip</div>
                    <p className="text-sm font-bold leading-relaxed text-[#0f380f] mb-4 font-mono">
                        "{data.quote}"
                    </p>
                    <div className="text-xs font-bold uppercase text-[#2d2d2d] text-right">
                        — {data.username || "Trainer"}
                    </div>
                    <div className="mt-4 flex justify-center">
                        <div className="animate-bounce text-xl">▼</div>
                    </div>
                </div>
            </div>
        ) : themeId === 'shinchan' ? (
            <div className="flex flex-col h-full relative z-10 justify-center items-center text-center p-4">
                <div className="bg-white border-4 border-[#333] p-6 shadow-[8px_8px_0_#ffd700] relative w-full rounded-[30px] transform rotate(-2deg)">
                    <div className="text-4xl mb-4">🐘</div>
                    <p className="text-2xl font-bold leading-relaxed text-[#333] mb-4">
                        "{data.quote}"
                    </p>
                    <div className="text-lg font-bold text-[#ff6b6b] text-right">
                        — {data.username || "Action Hero"}
                    </div>
                    <div className="absolute -bottom-4 -left-4 text-4xl transform rotate-12">✨</div>
                </div>
            </div>
        ) : themeId === 'swiss' ? (
            <div className="flex flex-col h-full relative z-10 bg-black text-white">
                <div className="absolute top-0 left-0 w-full h-full grid grid-cols-2 pointer-events-none opacity-20">
                    <div className="border-r border-white"></div>
                    <div></div>
                </div>
                
                <div className="relative z-10 h-full flex flex-col justify-between">
                    
                    <div className="flex-1 flex items-center min-h-0 my-4">
                        <p className="text-3xl font-bold leading-tight overflow-y-auto max-h-full custom-scrollbar pr-2 w-full">
                            "{data.quote}"
                        </p>
                    </div>
                    
                    <div className="text-right shrink-0">
                        <div className="text-[#ff3b30] font-black text-xl uppercase">
                            — {data.username || "You"}
                        </div>
                    </div>
                </div>
            </div>
        ) : themeId === 'glassmorphism' ? (
            <div className="flex flex-col h-full relative z-10 justify-center items-center text-center p-4">
                <div className="orb w-72 h-72 bg-purple-600/20 top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2"></div>
                
                <div className="glass-card p-8 relative z-10 border border-white/20 shadow-[0_8px_32px_rgba(31,38,135,0.2)]">
                    <div className="text-4xl mb-6 opacity-80">❝</div>
                    <p className="text-xl font-medium italic leading-relaxed text-white drop-shadow-sm mb-6">
                        "{data.quote}"
                    </p>
                    <div className="w-12 h-1 bg-gradient-to-r from-blue-400 to-purple-500 mx-auto rounded-full mb-4"></div>
                    <div className="text-sm font-bold uppercase tracking-widest text-blue-200">
                        — {data.username || "Visionary"}
                    </div>
                </div>
            </div>

        ) : themeId === 'harrypotter' ? (
            <div className="flex flex-col h-full relative z-10 justify-center items-center text-center p-4">
                <div className="w-full bg-[#f8e7be] border-4 double border-[#740001] p-8 relative shadow-lg">
                    <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 bg-[#740001] text-[#f8e7be] px-4 py-1 font-['Cinzel'] border border-[#d3a625]">
                        DAILY PROPHET
                    </div>
                    <div className="text-4xl mb-4 text-[#2c1810]">❝</div>
                    <p className="font-['Cinzel'] text-xl italic leading-relaxed text-[#2c1810]">
                        "{data.quote}"
                    </p>
                    <div className="mt-6 pt-4 border-t border-[#740001] w-full">
                        <div className="text-[#740001] text-xs uppercase tracking-widest mb-1">Head Boy/Girl</div>
                        <div className="font-bold text-lg text-[#2c1810]">{data.username || "The Apprentice"}</div>
                    </div>
                </div>
            </div>
        ) : themeId === 'neobrutalism' ? (
            <div className="flex flex-col h-full relative z-10 justify-center items-center text-center p-4">
                <div className="bg-white border-4 border-black p-8 relative shadow-[8px_8px_0_#000] rotate-[-2deg]">
                    <div className="absolute -top-5 left-1/2 transform -translate-x-1/2 bg-[#ccff00] text-black px-4 py-2 font-black uppercase border-4 border-black text-xl">
                        MANIFESTO
                    </div>
                    <p className="text-2xl font-black uppercase leading-tight mt-4">
                        "{data.quote}"
                    </p>
                </div>
                <div className="mt-12 bg-black text-white p-4 border-4 border-black rotate-2">
                    <div className="font-mono text-sm">SIGNED BY:</div>
                    <div className="font-bold text-xl uppercase">{data.username || "USER_01"}</div>
                </div>
            </div>
        ) : themeId === 'naruto' ? (
            <div className="flex flex-col h-full relative z-10 justify-center items-center text-center p-4">
                <div className="w-full bg-white border-y-4 border-black py-8 relative">
                    <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-[#ff6600] text-white px-4 py-1 font-['Shojumaru'] border-2 border-black">
                        MY NINDO
                    </div>
                    <p className="text-xl font-bold italic leading-relaxed text-[#1a1a1a]">
                        "{data.quote}"
                    </p>
                    <div className="mt-4 text-sm font-bold uppercase tracking-widest text-[#ff6600]">
                        — {data.username || "Future Leader"}
                    </div>
                </div>
                <div className="mt-8 text-6xl opacity-20">🍥</div>
            </div>
        ) : themeId === 'jjk' ? (
            <div className="flex flex-col h-full relative z-10 justify-center items-center text-center p-4">
                <div className="w-full bg-[#1a1a1a] border-2 border-[#8a2be2] p-8 relative shadow-[0_0_20px_rgba(138,43,226,0.2)]">
                    <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 bg-[#8a2be2] text-white px-4 py-1 font-black uppercase tracking-widest border border-white">
                        Inner Domain
                    </div>
                    <div className="text-4xl mb-4">🤞</div>
                    <p className="text-xl font-bold italic leading-relaxed text-white">
                        "{data.quote}"
                    </p>
                    <div className="mt-6 pt-4 border-t border-[#333]">
                        <div className="text-[#8a2be2] text-xs uppercase tracking-widest mb-1">Cursed Technique</div>
                        <div className="font-bold text-lg">{data.username || "The Honored One"}</div>
                    </div>
                </div>
            </div>
        ) : themeId === 'bollywood' ? (
            <div className="flex flex-col h-full relative z-10 justify-center items-center text-center p-4">
                <div className="text-6xl mb-4">🎬</div>
                <h2 className="month-title mb-8">DIALOGUE</h2>
                <div className="relative">
                    <span className="text-6xl text-[#ffd700] absolute -top-8 -left-4 opacity-50">"</span>
                    <p className="text-xl font-['Poppins'] italic leading-relaxed text-white drop-shadow-md">
                        {data.quote}
                    </p>
                    <span className="text-6xl text-[#ffd700] absolute -bottom-12 -right-4 opacity-50">"</span>
                </div>
                <div className="mt-12 border-t border-[#ffd700] pt-4 w-full">
                    <div className="text-[#ffd700] uppercase tracking-widest text-sm">Written By</div>
                    <div className="font-bold text-lg">{data.username || "The Legend"}</div>
                </div>
            </div>
        ) : (
            <div className="comparison-box p-6 border rounded relative mt-4 flex-1 flex flex-col justify-center">
                <div className="text-4xl absolute top-4 left-4 opacity-30">❝</div>
                <p className="text-lg font-medium italic leading-relaxed mb-4 relative z-10 text-center">
                    {data.mindsetEvolution || "Weaponised restlessness, architecting himself into something inevitable."}
                </p>
                <div className="h-px w-full bg-current opacity-20 my-4"></div>
                <p className="text-sm opacity-80 leading-relaxed text-center">
                    {data.quote || "A mind that refuses to sit still — always tearing itself down and rebuilding stronger."}
                </p>
                <div className="mt-8 text-right font-bold opacity-60 text-xs uppercase tracking-widest">
                    — {data.username || "The Protagonist"}
                </div>
            </div>
        )}
    </div>
  );

  // 7. SWOT
  paginateSwot(fullData.swot?.strengths || [], fullData.swot?.weaknesses || []).forEach((swotPage, pageIdx) => {
  const data = { ...fullData, swot: swotPage };
  slides.push(
    <div key={`swot-${pageIdx}`} className="slide flex flex-col w-[380px] h-[650px] p-8 shrink-0">
        <Header theme={themeId} title="Analysis" number={slideNumber(slides.length)} />
        
        {themeId === 'spotify' ? (
            <div className="flex flex-col h-full relative z-10 pt-2">
                <div className="flex-1 flex flex-col gap-4 min-h-0">
                    <div className="flex-1 flex flex-col min-h-0">
                        <div className="flex items-center gap-2 mb-2 shrink-0">
                            <div className="w-6 h-6 bg-[#1DB954] rounded-full flex items-center justify-center text-black text-xs font-bold">
                                ♡
                            </div>
                            <h2 className="text-lg font-bold text-white">Liked Songs</h2>
                        </div>
                        <div className="bg-[#282828] rounded-lg p-3 flex-1 overflow-y-auto custom-scrollbar">
                            <RenderList items={data.swot?.strengths || []} icon={icons.buff} theme={themeId} />
                        </div>
                    </div>
                    
                    <div className="flex-1 flex flex-col min-h-0">
                        <div className="flex items-center gap-2 mb-2 shrink-0">
                            <div className="w-6 h-6 bg-[#b3b3b3] rounded-full flex items-center justify-center text-black text-xs font-bold">
                                ✕
                            </div>
                            <h2 className="text-lg font-bold text-white">Hidden Tracks</h2>
                        </div>
                        <div className="bg-[#282828] rounded-lg p-3 opacity-70 flex-1 overflow-y-auto custom-scrollbar">
                            <RenderList items={data.swot?.weaknesses || []} icon={icons.debuff} theme={themeId} />
                        </div>
                    </div>
                </div>
            </div>
        ) : themeId === 'friends' ? (
            <div className="flex flex-col h-full relative z-10 p-4">
                
                <div className="flex-1 flex flex-col gap-4 relative z-10">
                    <div className="flex-1 bg-white p-4 rounded shadow-md border border-gray-200 transform rotate-[-1deg]">
                        <div className="text-green-600 font-['Gloria_Hallelujah'] text-xl mb-2 border-b-2 border-green-200 pb-1">
                            The Good Stuff
                        </div>
                        <ul className="space-y-2">
                            {(data.swot?.strengths || []).map((item, i) => (
                                <li key={i} className="flex gap-2 items-start">
                                    <span>👍</span>
                                    <span className="font-bold text-sm">{item}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                    
                    <div className="flex-1 bg-white p-4 rounded shadow-md border border-gray-200 transform rotate-[1deg]">
                        <div className="text-red-600 font-['Gloria_Hallelujah'] text-xl mb-2 border-b-2 border-red-200 pb-1">
                            The "Pivot!" Moments
                        </div>
                        <ul className="space-y-2">
                            {(data.swot?.weaknesses || []).map((item, i) => (
                                <li key={i} className="flex gap-2 items-start">
                                    <span>🛋️</span>
                                    <span className="font-bold text-sm">{item}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </div>
        ) : themeId === 'pokemon' ? (
            <div className="flex flex-col h-full relative z-10 pt-2">
                <div className="screen-glare"></div>
                <div className="flex-1 flex flex-col gap-4">
                    <div className="bg-white border-2 border-[#2d2d2d] p-3 shadow-[2px_2px_0_rgba(0,0,0,0.2)] flex-1">
                        <div className="text-xs font-bold uppercase mb-2 text-[#2d2d2d] border-b-2 border-[#2d2d2d] pb-1">Super Effective</div>
                        <ul className="space-y-2">
                            {(data.swot?.strengths || []).map((item, i) => (
                                <li key={i} className="flex gap-2 items-start text-xs font-bold text-[#0f380f]">
                                    <span className="text-[#2d2d2d]">●</span>
                                    <span>{item}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                    
                    <div className="bg-white border-2 border-[#2d2d2d] p-3 shadow-[2px_2px_0_rgba(0,0,0,0.2)] flex-1">
                        <div className="text-xs font-bold uppercase mb-2 text-[#2d2d2d] border-b-2 border-[#2d2d2d] pb-1">Not Very Effective</div>
                        <ul className="space-y-2">
                            {(data.swot?.weaknesses || []).map((item, i) => (
                                <li key={i} className="flex gap-2 items-start text-xs font-bold text-[#0f380f]">
                                    <span className="text-[#2d2d2d]">○</span>
                                    <span>{item}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </div>
        ) : themeId === 'shinchan' ? (
            <div className="flex flex-col h-full relative z-10 pt-2">
                <div className="flex-1 flex flex-col gap-4">
                    <div className="bg-white border-4 border-[#333] p-3 shadow-[6px_6px_0_#4ecdc4] flex-1 rounded-xl transform rotate-1">
                        <div className="text-xl font-bold mb-2 text-[#333] border-b-4 border-[#4ecdc4] pb-1 inline-block">Good Stuff! 👍</div>
                        <ul className="space-y-2 mt-2">
                            {(data.swot?.strengths || []).map((item, i) => (
                                <li key={i} className="flex gap-2 items-start text-lg font-bold text-[#333]">
                                    <span>⭐</span>
                                    <span>{item}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                    
                    <div className="bg-white border-4 border-[#333] p-3 shadow-[6px_6px_0_#ff6b6b] flex-1 rounded-xl transform rotate(-1deg)">
                        <div className="text-xl font-bold mb-2 text-[#333] border-b-4 border-[#ff6b6b] pb-1 inline-block">Bad Stuff! 👎</div>
                        <ul className="space-y-2 mt-2">
                            {(data.swot?.weaknesses || []).map((item, i) => (
                                <li key={i} className="flex gap-2 items-start text-lg font-bold text-[#333]">
                                    <span>🥦</span>
                                    <span>{item}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </div>

        ) : themeId === 'harrypotter' ? (
            <div className="flex flex-col h-full relative z-10 pt-2">
                <div className="flex-1 flex flex-col gap-4">
                    <div className="bg-[#f8e7be] border-2 border-[#740001] p-3 shadow-md flex-1 relative">
                        <div className="absolute -top-3 left-4 bg-[#740001] text-[#f8e7be] px-2 py-1 text-xs font-['Cinzel'] border border-[#d3a625]">
                            CHARMS (Strengths)
                        </div>
                        <ul className="space-y-2 mt-4">
                            {(data.swot?.strengths || []).map((item, i) => (
                                <li key={i} className="flex gap-2 items-start text-sm font-bold text-[#2c1810]">
                                    <span className="text-[#740001]">✨</span>
                                    <span className="font-['Cinzel']">{item}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                    
                    <div className="bg-[#f8e7be] border-2 border-[#740001] p-3 shadow-md flex-1 relative">
                        <div className="absolute -top-3 left-4 bg-[#2c1810] text-[#f8e7be] px-2 py-1 text-xs font-['Cinzel'] border border-[#d3a625]">
                            CURSES (Weaknesses)
                        </div>
                        <ul className="space-y-2 mt-4">
                            {(data.swot?.weaknesses || []).map((item, i) => (
                                <li key={i} className="flex gap-2 items-start text-sm font-bold text-[#2c1810]">
                                    <span className="text-[#740001]">⚡</span>
                                    <span className="font-['Cinzel']">{item}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </div>
        ) : themeId === 'aesthetic' ? (
            <div className="flex flex-col h-full relative z-10">
                <div className="flex-1 flex flex-col gap-6 relative z-10">
                    <div className="item flex-col items-start bg-white/80 border-none shadow-sm relative overflow-visible">
                        <div className="subtitle mb-2 text-[#f06292]">LOVES</div>
                        <ul className="space-y-2 w-full">
                            {(data.swot?.strengths || []).map((item, i) => (
                                <li key={i} className="flex items-start gap-2 text-sm text-[#4a4a4a]">
                                    <span className="text-[#f48fb1] mt-1">♥</span>
                                    <span className="font-['Playfair_Display']">{item}</span>
                                </li>
                            ))}
                        </ul>
                        <div className="absolute -right-2 -top-2 text-lg transform rotate-12">🎀</div>
                    </div>
                    
                    <div className="item flex-col items-start bg-white border-2 border-[#f8bbd0] shadow-md transform rotate-1 relative overflow-visible">
                        <div className="subtitle mb-2 text-[#f06292]">LEARNINGS</div>
                        <ul className="space-y-2 w-full">
                            {(data.swot?.weaknesses || []).map((item, i) => (
                                <li key={i} className="flex items-start gap-2 text-sm text-[#4a4a4a]">
                                    <span className="text-[#f48fb1] mt-1">☁</span>
                                    <span className="font-['Playfair_Display']">{item}</span>
                                </li>
                            ))}
                        </ul>
                        <div className="absolute -left-2 -bottom-2 text-lg transform -rotate-12">✨</div>
                    </div>
                </div>
            </div>
        ) : themeId === 'swiss' ? (
            <div className="flex flex-col h-full relative z-10">
                <div className="grid-bg"></div>
                
                <div className="flex-1 flex flex-col gap-4 relative z-10 min-h-0">
                    <div className="flex-1 bg-white border-2 border-black p-4 min-h-0 flex flex-col">
                        <div className="text-white bg-black inline-block px-2 py-1 font-bold uppercase text-sm mb-4 shrink-0 self-start">Strengths</div>
                        <div className="flex flex-col gap-3 overflow-y-auto custom-scrollbar pr-2 flex-1">
                            {(data.swot?.strengths || []).map((item, i) => (
                                <div key={i} className="flex gap-3 items-start shrink-0">
                                    <span className="text-[#ff3b30] font-bold">+</span>
                                    <span className="font-bold leading-tight">{item}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                    
                    <div className="flex-1 bg-black text-white p-4 min-h-0 flex flex-col">
                        <div className="text-black bg-white inline-block px-2 py-1 font-bold uppercase text-sm mb-4 shrink-0 self-start">Weaknesses</div>
                        <div className="flex flex-col gap-3 overflow-y-auto custom-scrollbar pr-2 flex-1">
                            {(data.swot?.weaknesses || []).map((item, i) => (
                                <div key={i} className="flex gap-3 items-start shrink-0">
                                    <span className="text-[#ff3b30] font-bold">-</span>
                                    <span className="font-bold leading-tight">{item}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        ) : themeId === 'glassmorphism' ? (
            <div className="flex flex-col h-full relative z-10 pt-4">
                <div className="orb w-40 h-40 bg-green-500/20 top-0 left-0"></div>
                <div className="orb w-40 h-40 bg-red-500/20 bottom-0 right-0"></div>
                
                <div className="text-center mb-4 relative z-10 shrink-0">
                    <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-blue-200">Analysis</h2>
                    <div className="text-xs uppercase tracking-[0.2em] text-blue-200/70">Strengths & Weaknesses</div>
                </div>
                
                <div className="flex-1 flex flex-col gap-4 relative z-10 min-h-0">
                    <div className="glass-card p-4 border-l-4 border-l-green-400 flex-1 flex flex-col min-h-0">
                        <div className="text-xs font-bold uppercase tracking-widest text-green-300 mb-2 flex items-center gap-2 shrink-0">
                            <span className="text-lg">▲</span> Strengths
                        </div>
                        <div className="overflow-y-auto flex-1 pr-1 custom-scrollbar">
                            <RenderList items={data.swot?.strengths || []} icon={icons.buff} theme={themeId} />
                        </div>
                    </div>
                    
                    <div className="glass-card p-4 border-l-4 border-l-red-400 flex-1 flex flex-col min-h-0">
                        <div className="text-xs font-bold uppercase tracking-widest text-red-300 mb-2 flex items-center gap-2 shrink-0">
                            <span className="text-lg">▼</span> Weaknesses
                        </div>
                        <div className="overflow-y-auto flex-1 pr-1 custom-scrollbar">
                            <RenderList items={data.swot?.weaknesses || []} icon={icons.debuff} theme={themeId} />
                        </div>
                    </div>
                </div>
            </div>
        ) : themeId === 'neobrutalism' ? (
            <div className="flex flex-col h-full relative z-10 pt-2">
                <div className="border-4 border-black bg-[#ff00ff] p-2 mb-2 shadow-[4px_4px_0_#000] rotate-[-1deg] shrink-0">
                    <h2 className="text-3xl font-black uppercase leading-none text-white">SYSTEM<br/>CHECK</h2>
                </div>
                
                <div className="flex-1 flex flex-col gap-3 min-h-0">
                    <div className="bg-white border-4 border-black p-2 relative shadow-[4px_4px_0_#000] flex-1 flex flex-col min-h-0">
                        <div className="absolute -top-3 -left-2 bg-[#ccff00] text-black border-2 border-black text-[10px] px-2 py-0.5 font-bold uppercase">PROS</div>
                        <div className="overflow-y-auto flex-1 pr-1 flex flex-col gap-2 pt-2">
                            {(data.swot?.strengths || []).map((item, i) => (
                                <div key={i} className="border-2 border-black bg-white p-2 flex gap-2 items-center shadow-[2px_2px_0_#000] shrink-0">
                                    <span className="font-bold text-lg">{icons.buff}</span>
                                    <span className="text-xs font-bold leading-tight">{item}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                    
                    <div className="bg-black border-4 border-white p-2 relative shadow-[4px_4px_0_#000] text-white flex-1 flex flex-col min-h-0">
                        <div className="absolute -top-3 -right-2 bg-[#ff00ff] text-black border-2 border-black text-[10px] px-2 py-0.5 font-bold uppercase">CONS</div>
                        <div className="overflow-y-auto flex-1 pr-1 flex flex-col gap-2 pt-2">
                            {(data.swot?.weaknesses || []).map((item, i) => (
                                <div key={i} className="border-2 border-white bg-black p-2 flex gap-2 items-center shadow-[2px_2px_0_#fff] shrink-0">
                                    <span className="font-bold text-lg">{icons.debuff}</span>
                                    <span className="text-xs font-bold leading-tight">{item}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        ) : themeId === 'naruto' ? (
            <div className="flex flex-col h-full relative z-10 pt-4">
                <div className="text-center mb-6">
                    <h2 className="font-['Shojumaru'] text-2xl">JUTSU & FLAWS</h2>
                    <div className="text-[#ff6600] uppercase tracking-widest text-xs font-bold">Combat Analysis</div>
                </div>
                
                <div className="flex-1 flex flex-col gap-6">
                    <div className="bg-[#f4e4bc] border-2 border-black p-4 relative shadow-md rotate-1">
                        <div className="absolute -top-3 -left-2 bg-[#ff6600] text-white text-xs px-2 py-1 font-bold uppercase border border-black">Secret Techniques</div>
                        <RenderList items={data.swot?.strengths || []} icon={icons.buff} theme={themeId} />
                    </div>
                    
                    <div className="bg-[#f4e4bc] border-2 border-black p-4 relative shadow-md rotate-[-1deg]">
                        <div className="absolute -top-3 -right-2 bg-[#1a1a1a] text-white text-xs px-2 py-1 font-bold uppercase border border-black">Vulnerabilities</div>
                        <RenderList items={data.swot?.weaknesses || []} icon={icons.debuff} theme={themeId} />
                    </div>
                </div>
            </div>
        ) : themeId === 'jjk' ? (
            <div className="flex flex-col h-full relative z-10 pt-4">
                <div className="text-center mb-6">
                    <h2 className="text-3xl font-black text-white mb-1 tracking-tighter">TECHNIQUE ANALYSIS</h2>
                    <div className="text-[#8a2be2] uppercase tracking-widest text-xs font-bold">Sorcerer Profile</div>
                </div>
                
                <div className="flex-1 flex flex-col gap-6">
                    <div className="bg-[#1a1a1a] border border-[#8a2be2] p-4 relative shadow-[0_0_10px_rgba(138,43,226,0.1)]">
                        <div className="absolute -top-3 -left-2 bg-[#8a2be2] text-white text-xs px-2 py-1 font-bold uppercase border border-white">Innate Techniques</div>
                        <RenderList items={data.swot?.strengths || []} icon={icons.buff} theme={themeId} />
                    </div>
                    
                    <div className="bg-[#1a1a1a] border border-red-900 p-4 relative shadow-[0_0_10px_rgba(139,0,0,0.1)]">
                        <div className="absolute -top-3 -right-2 bg-red-900 text-white text-xs px-2 py-1 font-bold uppercase border border-white">Heavenly Restriction</div>
                        <RenderList items={data.swot?.weaknesses || []} icon={icons.debuff} theme={themeId} />
                    </div>
                </div>
            </div>
        ) : (
            <>
                <div className="mb-6">
                    <h2 className="month-title text-3xl">Traits</h2>
                    <div className="subtitle">Buffs & Debuffs</div>
                </div>
                
                <div className="mb-8">
                    <h3 className="text-xs font-bold uppercase opacity-70 mb-3 border-b pb-1 inline-block">Strengths</h3>
                    <RenderList items={data.swot?.strengths || []} icon={icons.buff} theme={themeId} />
                </div>
                
                <div>
                    <h3 className="text-xs font-bold uppercase opacity-70 mb-3 border-b pb-1 inline-block">Weaknesses</h3>
                    <RenderList items={data.swot?.weaknesses || []} icon={icons.debuff} theme={themeId} />
                </div>
            </>
        )}
    </div>
  );
  });

  // 8. Finale
  slides.push(
    <div key="finale" className="slide cover flex flex-col w-[380px] h-[650px] p-8 shrink-0 justify-center items-center text-center">
        {themeId === 'spotify' ? (
            <div className="flex flex-col items-center justify-center h-full relative z-10 w-full bg-gradient-to-b from-[#404040] to-[#121212]">
                <div className="text-[#1DB954] font-black text-6xl mb-2">{CURRENT_YEAR + 1}</div>
                <div className="text-white font-bold text-2xl mb-8">Pre-Save Now</div>
                
                <div className="w-64 h-64 bg-[#282828] shadow-2xl mb-8 flex items-center justify-center relative group cursor-pointer">
                    <div className="text-[#b3b3b3] text-6xl group-hover:scale-110 transition-transform">?</div>
                    <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <div className="w-16 h-16 bg-[#1DB954] rounded-full flex items-center justify-center text-black text-3xl pl-1">▶</div>
                    </div>
                </div>
                
                <div className="px-6 py-3 bg-white text-black rounded-full font-bold text-sm uppercase tracking-widest hover:scale-105 transition-transform">
                    Listen to Trailer
                </div>
            </div>
        ) : themeId === 'friends' ? (
            <div className="flex flex-col h-full relative z-10 p-4 justify-center items-center">
                <div className="peephole-frame bg-[#f5f0e1] flex items-center justify-center">
                    <div className="text-center">
                        <div className="friends-title text-xl mb-2">The One With</div>
                        <div className="text-4xl font-bold mb-2">{CURRENT_YEAR + 1}</div>
                    </div>
                </div>
                <div className="mt-8 text-center">
                    <div className="text-2xl font-['Gloria_Hallelujah'] mb-4">
                        See you at the coffee house!
                    </div>
                    <div className="flex justify-center gap-2">
                       <span className="friends-dot dot-red"></span>
                       <span className="friends-dot dot-blue"></span>
                       <span className="friends-dot dot-yellow"></span>
                    </div>
                </div>
            </div>
        ) : themeId === 'aesthetic' ? (
            <div className="flex flex-col h-full relative z-10 justify-center items-center text-center p-4">
                <div className="item flex-col items-center bg-white/90 border-2 border-[#f8bbd0] shadow-lg p-10 relative overflow-visible">
                    <div className="font-['Playfair_Display'] text-sm font-bold uppercase tracking-[0.3em] text-[#f06292] mb-4">
                        The Story Continues
                    </div>
                    <h1 className="font-['Cormorant_Garamond'] text-6xl font-bold mb-4 text-[#880e4f]">
                        {CURRENT_YEAR + 1}
                    </h1>
                    <div className="w-24 h-1 bg-[#f48fb1] mx-auto rounded-full mb-6"></div>
                    <div className="font-['Playfair_Display'] text-xs font-medium text-[#ad1457] uppercase tracking-widest">
                        See you soon, love
                    </div>
                    <div className="absolute -bottom-6 -right-6 text-4xl transform rotate-12">💋</div>
                    <div className="absolute -top-6 -left-6 text-4xl transform -rotate-12">💌</div>
                </div>
            </div>
        ) : themeId === 'swiss' ? (
            <div className="flex flex-col h-full relative z-10 p-8 bg-[#ff3b30] text-white justify-center items-center text-center">
                <div className="text-9xl font-black tracking-tighter mb-4">
                    {CURRENT_YEAR + 1}
                </div>
                <div className="text-2xl font-bold uppercase tracking-widest border-t-4 border-white pt-4 w-full">
                    To Be Continued
                </div>
            </div>
        ) : themeId === 'glassmorphism' ? (
            <div className="flex flex-col items-center justify-center h-full relative z-10 w-full">
                <div className="orb w-96 h-96 bg-gradient-to-br from-blue-600/30 to-purple-600/30 top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2"></div>
                
                <div className="glass-card p-10 relative z-10 border border-white/20 shadow-[0_8px_32px_rgba(31,38,135,0.3)]">
                    <div className="text-sm font-bold uppercase tracking-[0.3em] text-blue-200 mb-6">The Journey Continues</div>
                    <h1 className="text-6xl font-bold mb-4 bg-clip-text text-transparent bg-gradient-to-r from-white to-blue-100">
                        {CURRENT_YEAR + 1}
                    </h1>
                    <div className="w-24 h-1 bg-gradient-to-r from-blue-400 to-purple-500 mx-auto rounded-full mb-8"></div>
                    <div className="text-xs font-medium text-white/60 uppercase tracking-widest">
                        Loading Next Chapter...
                    </div>
                </div>
            </div>
        ) : themeId === 'neobrutalism' ? (
            <div className="flex flex-col items-center justify-center h-full relative z-10 w-full">
                <div className="border-4 border-black bg-[#ccff00] p-8 shadow-[8px_8px_0_#000] rotate-2 mb-8">
                    <h1 className="text-6xl font-black uppercase leading-none">GAME<br/>OVER</h1>
                </div>
                <div className="bg-white border-4 border-black p-4 rotate-[-2deg] shadow-[4px_4px_0_#000]">
                    <div className="font-mono font-bold text-xl">INSERT COIN</div>
                    <div className="font-black text-4xl">{CURRENT_YEAR + 1}</div>
                </div>
                <div className="mt-12 bg-black text-white px-4 py-1 font-mono text-xs">
                    SYSTEM SHUTDOWN
                </div>
            </div>
        ) : themeId === 'naruto' ? (
            <div className="flex flex-col items-center justify-center h-full relative z-10 w-full">
                <div className="spiral-bg"></div>
                <div className="text-4xl font-['Shojumaru'] mb-4">TO BE CONTINUED</div>
                <div className="text-xl font-bold mb-8">IN {CURRENT_YEAR + 1}</div>
                <div className="w-32 h-32 bg-[#ff6600] rounded-full flex items-center justify-center border-4 border-black shadow-[0_0_0_10px_rgba(255,102,0,0.3)]">
                    <span className="text-6xl text-white font-black">火</span>
                </div>
                <div className="mt-12 font-bold uppercase tracking-widest text-xs">Never Give Up</div>
            </div>
        ) : themeId === 'jjk' ? (
            <div className="flex flex-col items-center justify-center h-full relative z-10 w-full bg-black">
                <div className="cursed-energy-bg"></div>
                <div className="border-4 border-[#8a2be2] p-8 text-center relative z-10 bg-[#1a1a1a]/80 backdrop-blur-sm">
                    <div className="text-6xl mb-4 animate-pulse">⬛</div>
                    <h1 className="text-4xl font-black text-white mb-2 tracking-tighter">SEALED</h1>
                    <div className="text-[#8a2be2] uppercase tracking-widest text-xs font-bold mb-8">Sealed Until Next Year</div>
                    
                    <div className="text-white text-lg font-bold">
                        Releasing in {CURRENT_YEAR + 1}
                    </div>
                </div>
            </div>
        ) : themeId === 'bollywood' ? (
            <div className="flex flex-col items-center justify-center h-full relative z-10 bg-black/80 w-full">
                <div className="border-4 border-double border-white p-8 text-center">
                    <h1 className="text-6xl font-serif text-white mb-4 tracking-widest">THE END</h1>
                    <div className="text-[#ffd700] italic text-xl mb-8">The Sequel Is Coming...</div>
                    <div className="text-white uppercase tracking-[0.5em] text-xs">See you in {CURRENT_YEAR + 1}</div>
                </div>
            </div>
        ) : themeId === 'webslinger' ? (
            <div className="flex flex-col items-center justify-center h-full w-full relative z-10">
                <div className="comic-burst text-5xl mb-6 rotate-[-6deg]">THE END?</div>
                <div className="bg-white text-black border-[3px] border-black px-4 py-3 font-bold text-center shadow-[5px_5px_0_#1c3f94] mb-6">"{data.oneLineSummary}"</div>
                <div className="bg-[#ffd60a] text-black border-[3px] border-black px-3 py-1 font-['Bangers'] text-xl tracking-wide rotate-2">Continued in issue #{(CURRENT_YEAR + 1) % 100}!</div>
            </div>
        ) : themeId === 'doomsday' ? (
            <div className="flex flex-col items-center justify-center h-full w-full relative z-10">
                <div className="year-tag mb-6">Transmission ends</div>
                <div className="ring mb-8"><span className="font-['Orbitron'] text-2xl font-black text-[#7cffa0]">{CURRENT_YEAR + 1}</span></div>
                <div className="big-title text-center !text-4xl mb-4">PROTOCOL<br/>CONTINUES</div>
                <div className="text-sm italic opacity-80 max-w-[260px] text-center">"{data.oneLineSummary}"</div>
            </div>
        ) : (
            <>
                <div className="year-tag mb-4">FINAL VERDICT</div>
                <div className="text-2xl font-bold mb-8 italic">"{data.oneLineSummary}"</div>
                <div className="w-16 h-1 bg-current mb-8"></div>
                <div className="text-sm uppercase tracking-widest font-bold">See You In</div>
                <div className="text-6xl font-black mt-2">{CURRENT_YEAR + 1}</div>
                <div className="mt-12 opacity-50 text-xs uppercase tracking-[0.2em]">Generated by Recap AI</div>
            </>
        )}
    </div>
  );

  return (
    <div ref={rootRef} className={`instagram-theme-root theme-${themeId} ig-theme-container`}>
      {withStyles && <style>{THEME_STYLES}</style>}
      <div className="carousel-container" style={compact ? { padding: 0, gap: 16 } : undefined}>
        {maxSlides ? slides.slice(0, maxSlides) : slides}
      </div>
    </div>
  );
};

/** Theme CSS on its own, so many thumbnails can share one copy. */
export const InstagramThemeStyles: React.FC = () => <style>{THEME_STYLES}</style>;

export default InstagramThemeRenderer;
