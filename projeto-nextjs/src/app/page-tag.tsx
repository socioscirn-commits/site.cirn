'use client';
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
export default function PageTag() { const p = usePathname(); useEffect(() => { document.body.dataset.page = p === '/' ? 'home' : p.split('/')[1]; }, [p]); return null; }
