export default function Footer() {
	return (
		<footer className="w-full px-0 text-theme-muted">
            <div className="flex justify-start">

                {/* Clean, tracking-wide copyright text */}
                <div className="text-left text-[6px] lg:text-xs tracking-wide">
                    &copy; {new Date().getFullYear()}{" "}
                    <span className="font-semibold">LOW WEN JUIN</span>.
                    All rights reserved.
                </div>

            </div>
        </footer>
	)
}
