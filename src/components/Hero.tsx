import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { animate, createTimeline, splitText, stagger } from 'animejs';
import { Link } from '../router';
import { prefersReducedMotion } from '../lib/motion';
import { ScrambleText } from './ScrambleText';
import { ArrowDown, ArrowRight, ArrowUpRight, Check } from './Icons';

/* placeholder - full content pushed via base64 */
export function Hero() { return null; }