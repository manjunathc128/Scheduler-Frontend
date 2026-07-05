
interface JobsPageProps {
    children: React.ReactNode;
}

export default function JobsPage({ children }: JobsPageProps) {
    return (
        <>
            {children}
            <p>
                Job Page rendered
            </p>
        </>
    )
}