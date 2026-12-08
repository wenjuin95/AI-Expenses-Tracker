import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowLeft } from "@fortawesome/free-solid-svg-icons";

export default function BackToOptions({
	onBack,
	className = "",
}: {
	onBack?: () => void;
	className?: string;
}) {
	if (!onBack) return null;

	return (
		<button
			type="button"
			onClick={onBack}
			className={`inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 ${className}`}
		>
			<FontAwesomeIcon icon={faArrowLeft} aria-hidden="true" />
			Back to options
		</button>
	);
}
