import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faWifi } from "@fortawesome/free-solid-svg-icons";

export default function OfflinePage() {
	return (
		<div
			role="status"
			className="mb-6 flex items-start gap-3 rounded-xl border border-amber-300 bg-amber-50 p-4 text-amber-900"
		>
			<FontAwesomeIcon icon={faWifi} className="mt-1" aria-hidden="true" />
			<div>
				<p className="font-semibold">You&apos;re offline</p>
				<p className="mt-1 text-sm">
					Saved expenses, manual entry, and bill splitting are available. Receipt OCR needs an internet connection to reach Google Gemini.
				</p>
			</div>
		</div>
	);
}
