'use client'

import { useCounterStore } from "@/providers/counter-store-provider";
import React from "react";
const Counter = () => {
    const count = useCounterStore((s) => s.count)

    return (
        <p>{count}</p>
    )
}

export default Counter