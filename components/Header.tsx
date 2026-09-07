import Link from "next/link"

export const Header = () => {
    return (
        <div className="flex justify-between items-center p-4 border-b border-gray-200">
            <h1>Zimplify</h1>
            <Link href="/">Home</Link>
            <Link href="/test-ollama">Test Ollama</Link>
        </div>
    )
}