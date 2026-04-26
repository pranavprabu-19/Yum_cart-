import { useState, useEffect, useRef } from 'react';

interface Coordinates {
    lat: number;
    lng: number;
}

export const useSmoothPosition = (targetPos: Coordinates, duration: number = 1000) => {
    const [currentPos, setCurrentPos] = useState(targetPos);
    const frameRef = useRef<number>(0);
    const startTimeRef = useRef<number>(0);
    const startPosRef = useRef(targetPos);

    useEffect(() => {
        // When target changes, start a new animation from current position
        startPosRef.current = currentPos;
        startTimeRef.current = performance.now();

        const animate = (time: number) => {
            const elapsed = time - startTimeRef.current;
            const progress = Math.min(elapsed / duration, 1);

            // Linear interpolation (Lerp)
            const lat = startPosRef.current.lat + (targetPos.lat - startPosRef.current.lat) * progress;
            const lng = startPosRef.current.lng + (targetPos.lng - startPosRef.current.lng) * progress;

            setCurrentPos({ lat, lng });

            if (progress < 1) {
                frameRef.current = requestAnimationFrame(animate);
            }
        };

        frameRef.current = requestAnimationFrame(animate);

        return () => {
            cancelAnimationFrame(frameRef.current);
        };
    }, [targetPos.lat, targetPos.lng, duration]);

    return currentPos;
};
