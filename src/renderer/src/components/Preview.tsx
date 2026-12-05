import { forwardRef } from "react";

export interface PreviewProps {
    src?: string;
    stream?: MediaStream | null;
    controls?: boolean;
    muted?: boolean;
    autoPlay?: boolean;
}

/** 16:9 recessed well for the live capture or the finished take. */
export const Preview = forwardRef<HTMLVideoElement, PreviewProps>(function Preview(
    { src, stream, controls, muted = true, autoPlay = true },
    ref
) {
    return (
        <div className="preview">
            <video
                ref={(node) => {
                    if (typeof ref === "function") ref(node);
                    else if (ref) (ref as React.MutableRefObject<HTMLVideoElement | null>).current = node;
                    if (node && stream !== undefined) node.srcObject = stream;
                }}
                src={src}
                controls={controls}
                muted={muted}
                autoPlay={autoPlay}
                playsInline
            />
        </div>
    );
});
