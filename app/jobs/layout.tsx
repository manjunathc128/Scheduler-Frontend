interface  LayoutProps {
    children: React.ReactNode
}


export default function Jobslayout({children }: LayoutProps) {
    return (
        <>
        {children}

        <p>
            'Job Layout rendered Layout.tsx '
        </p>
        </>
    )
}