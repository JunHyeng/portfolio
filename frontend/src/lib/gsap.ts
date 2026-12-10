// GSAP 플러그인 등록은 이 파일 한 곳에서만 한다.
// 컴포넌트에서는 'gsap' 대신 여기서 import 하고, 애니메이션은 useGSAP() 안에서 만든다.
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);
gsap.defaults({ ease: 'power3.out', duration: 0.8 });

export { gsap, ScrollTrigger, SplitText, useGSAP };
