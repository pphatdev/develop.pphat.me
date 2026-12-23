/**
 * Code block with a Copy button and a "Copied" tooltip (libraries-dev-style › Code block).
 * The button renders on the server but only works after hydration; the code stays
 * selectable either way.
 */

import { useEffect, useRef, useState } from 'react';

type CopyState = 'idle' | 'copied' | 'failed';

export default function CodeBlock({ code, label }: { code: string; label?: string }) {
    const [state, setState] = useState<CopyState>('idle');
    const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
    useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

    async function copy() {
        try {
            await navigator.clipboard.writeText(code);
            setState('copied');
        } catch {
            setState('failed');
        }
        if (timer.current) clearTimeout(timer.current);
        timer.current = setTimeout(() => setState('idle'), 1500);
    }

    return (
        <div className="code-block">
            {label && <span className="code-label">{label}</span>}
            <pre><code>{code}</code></pre>
            <button type="button" className="code-copy" aria-label="Copy code" onClick={copy}>
                <span className="code-copy-icon" aria-hidden="true" data-state={state} />
                {state !== 'idle' && (
                    <span className="tooltip" role="status">{state === 'copied' ? 'Copied' : 'Couldn’t copy'}</span>
                )}
            </button>
        </div>
    );
}
