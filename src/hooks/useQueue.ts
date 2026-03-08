import { useState } from "react";

const useQueue = <T>(size: number) => {
    const [buffer, setBuffer] = useState<T[]>(new Array(size));


    const addToQueue = (item: T) => {

        setBuffer(prevBuffer => {
            const newBuffer = [...prevBuffer, item];

            if (newBuffer.length > size) {
                newBuffer.shift();
            }

            return newBuffer;
        });
    }


    const getLatestDataFrame = () => {
        return buffer[buffer.length - 1];
    }

    return [buffer, addToQueue, getLatestDataFrame] as const;
}

export default useQueue;
