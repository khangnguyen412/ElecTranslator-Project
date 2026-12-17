import { useState, useCallback, useEffect } from 'react';

export type Notice = { type: 'success' | 'error' | 'info', title: string }

export const useNotice = () => {
    const [notice, setNotice] = useState<Notice | null>(null);
    const dismissNotice = useCallback(() => setNotice(null), []);

    useEffect(() => {
        if (!notice) return;
        const timer = setTimeout(() => setNotice(null), notice.type === 'error' ? 15000 : 5000);
        return () => clearTimeout(timer);
    }, [notice]);

    return { notice, showNotice: setNotice, dismissNotice };
}