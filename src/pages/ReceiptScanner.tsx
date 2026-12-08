import { useState, useEffect } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faTrash, faKey, faChevronRight } from "@fortawesome/free-solid-svg-icons";

import { parseReceipts } from "../api/expenseApi";
import BackToOptions from "../components/BackToOptions";
import PreventRefresh from "../components/PreventRefresh";
import Popup from "../components/Popup";
import BatchReviewPage from "./BatchReviewPage";

import { getErrorMessage } from "../types/errors";
import type { Receipt, ReceiptScannerProps } from "../types/expenses";

export default function ReceiptScanner({ onReviewComplete, onBackToOptions, onReceiptScanned, children }: ReceiptScannerProps) {
	const [apiKey, setApiKey] = useState("");
	const [isApiKeySaved, setIsApiKeySaved] = useState(false);
	const [showDeleteApiKeyPopup, setShowDeleteApiKeyPopup] = useState(false);
	const [deleteApikeySuccess, setDeleteApiKeySuccess] = useState(false);
	const [showApiKeySavedPopup, setShowApiKeySavedPopup] = useState(false);

	const [selectedFile, setSelectedFile] = useState<File[]>([]);
	const [loading, setLoading] = useState(false);
	const [isOnline, setIsOnline] = useState(() => navigator.onLine);
	const [result, setResult] = useState<Receipt[] | null>(null);
	const [error, setError] = useState<string | null>(null);

	useEffect(() => {
		const handleOnline = () => setIsOnline(true);
		const handleOffline = () => setIsOnline(false);

		window.addEventListener("online", handleOnline);
		window.addEventListener("offline", handleOffline);

		return () => {
			window.removeEventListener("online", handleOnline);
			window.removeEventListener("offline", handleOffline);
		};
	}, []);

	useEffect(() => {
		const savedKey = localStorage.getItem("api_key");
		if (savedKey) {
			setApiKey(savedKey);
			setIsApiKeySaved(true);
		}
	}, []);

	const handleSaveApiKey = () => {
		if (!apiKey.trim()) return;
		localStorage.setItem("api_key", apiKey.trim());
		setIsApiKeySaved(true);
		setShowApiKeySavedPopup(true);
	}

	const handleRemoveApiKey = () => {
		setShowDeleteApiKeyPopup(true);
	}

	const comfirmDeleteApiKey = () => {
		setDeleteApiKeySuccess(true);
		localStorage.removeItem("api_key");
		setApiKey("");
		setIsApiKeySaved(false);
		setShowDeleteApiKeyPopup(false);
	}

	const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
		const file = Array.from(event.target.files || []);

		if (file.length === 0) return;

		setSelectedFile((prevFiles) => (prevFiles ? [...prevFiles, ...file] : file));
		setResult(null); // Reset previous result
		setError(null); // Reset previous error
	};

	const handleUpload = async () => {
		if (!selectedFile || selectedFile.length === 0) {
			setError("No file selected.");
			return;
		}

		if (!navigator.onLine) {
			setError("Receipt OCR needs an internet connection to reach Google Gemini. Your selected files are still here; reconnect and try again.");
			return;
		}

		setLoading(true);
		setError(null); // Reset previous error

		try {
			const data = await parseReceipts(selectedFile);
			console.log("Parsed Receipts:", data);
			const receipts = data
				.map(({ receipt }) => receipt)
				.filter((receipt): receipt is Receipt => receipt !== null);

			if (onReceiptScanned && receipts[0]) {
				onReceiptScanned(receipts[0]);
				return;
			}

			setResult(receipts);
		} catch (err) {
			const ErrorMessage = getErrorMessage(err);
			if (ErrorMessage.toLocaleLowerCase().includes("api key")) {
				console.error("Invalid API key provided. Please check your API key and try again.");
				setError("Invalid API key. Please check your API key and try again.");
			} else if (!navigator.onLine) {
				setError("Receipt OCR needs an internet connection to reach Google Gemini. Your selected files are still here; reconnect and try again.");
			} else {
				console.error("An unexpected error occurred while processing the receipt. Please try again later.");
				setError("An unexpected error occurred while processing the receipt. Please try again later.");
			}
		} finally {
			setLoading(false);
		}
	}

	if (result && result.length > 0) {
		return (
			<div className="space-y-4">
				<BackToOptions onBack={onBackToOptions} />
				<BatchReviewPage
					results={result}
					setResults={setResult}
					setFiles={setSelectedFile}
					onReviewComplete={onReviewComplete}
				/>
			</div>
		)
	}

	if (!isApiKeySaved) {
		return (
			<>
				{/* catch error key */}
				<Popup
					open={Boolean(error)}
					type="error"
					title="API Error"
					message={error ?? ""}
					onOk={() => setError(null)}
				/>

				<Popup
					open={deleteApikeySuccess}
					type="success"
					title="API Key Deleted"
					message="Your API key has been deleted successfully."
					onOk={() => {
						window.location.reload();
					}}
				/>

				<BackToOptions onBack={onBackToOptions} />

				<div className="bg-white border border-slate-200 rounded-xl p-8 shadow-sm max-w-md mx-auto mt-6">
					<div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mb-4 text-xl">
						<FontAwesomeIcon icon={faKey} />
					</div>

					<h2 className="text-xl font-bold text-slate-900 mb-2">Setup Gemini API</h2>

					<p className="text-sm text-slate-500 mb-6">
						To use the AI receipt scanner, please enter your own Google Gemini API key. This key is saved locally on your device and is never sent to our servers.
					</p>

					<details className="group mb-6 [&_summary::-webkit-details-marker]:hidden">
						<summary className="flex items-center text-sm font-semibold text-slate-900 cursor-pointer list-none select-none">
							<FontAwesomeIcon
								icon={faChevronRight}
								className="h-3 w-3 text-slate-500 transition-transform group-open:rotate-90"
							/>
							<span className="ml-2 text-slate-500">Setup Guide</span>
						</summary>
						<p className="text-sm text-slate-500 mt-4">
							1. Visit <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:underline">Google AI Studio</a>.<br />
							2. Sign in with your Google account.<br />
							3. Click on API keys in the left sidebar or the top navigation menu.<br />
							4. Click the Create API key button.<br />
							5. Select an existing Google Cloud project or let AI Studio automatically create a new key-project pair for you.<br />
							6. Copy the generated API key and paste it into the input field below.<br />
							7. Click Save to store your API key locally.
						</p>
					</details>

					<div className="space-y-4">
						<div>
							<label className="block text-xs font-medium text-slate-700 mb-1">API Key</label>
							<input
								type="password"
								value={apiKey}
								onChange={(e) => setApiKey(e.target.value)}
								placeholder="AIzaSy..."
								className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
							/>
						</div>

						<button
							onClick={handleSaveApiKey}
							disabled={!apiKey.trim()}
							className="w-full py-2.5 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
						>
							Save
						</button>

						<p className="text-xs text-center text-slate-400 mt-4">
							Don't have a key? Get one for free from <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:underline">Google AI Studio</a>.
						</p>

					</div>
				</div>
			</>
		);
	}

return (
		<div className="max-w-4xl mx-auto space-y-6 rounded-xl p-4 sm:p-6 bg-white border border-slate-200">
			<PreventRefresh enabled={Boolean(selectedFile?.length || result?.length)} />

			<Popup
				open={showDeleteApiKeyPopup}
				type="cancel"
				title="Delete API Key"
				message="Are you sure you want to delete your saved API key? This action cannot be undone."
				onOk={comfirmDeleteApiKey}
				onCancel={() => setShowDeleteApiKeyPopup(false)}
			/>

			<Popup
				open={Boolean(error)}
				type="error"
				title="Upload Error"
				message={error ?? ""}
				onOk={() => setError(null)}
			/>

			<Popup
				open={showApiKeySavedPopup}
				type="success"
				title="API Key Saved"
				message="Your API key has been saved successfully."
				onOk={() => setShowApiKeySavedPopup(false)}
			/>

			<div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
				<div>
					<h1 className="text-2xl font-bold text-slate-900">Upload Receipt</h1>
					<p className="text-sm text-slate-500 mt-1">
						Upload a receipt and review the extracted information before saving.
					</p>
				</div>

				<div className="flex flex-col sm:items-end gap-3 bg-white sm:bg-transparent p-3 sm:p-0 rounded-lg border sm:border-none border-slate-200">
					<div className="flex items-center gap-2">
						<p className="text-xs text-slate-700">API Key:</p>
						<span className="font-mono text-xs text-slate-500 px-2 py-1 rounded-md border border-gray-200 bg-slate-50">
							{`${apiKey.slice(0, 4)}***`}
						</span>
					</div>
					<button
						onClick={handleRemoveApiKey}
						className="text-xs text-red-500 bg-red-50 hover:bg-red-400 hover:text-red-800 px-3 py-2 rounded-md flex items-center justify-center sm:justify-start gap-2 transition-colors border border-red-200 w-full sm:w-auto"
						title="Delete saved API key"
					>
						<FontAwesomeIcon icon={faTrash} className="w-3 h-3" /> Remove API Key
					</button>
				</div>
			</div>

			<div className="space-y-4 bg-white border border-slate-200 rounded-xl p-4 sm:p-6 shadow-sm">
				<div className="relative space-y-4">
				<div className="border-2 border-dashed border-slate-200 rounded-lg p-6 sm:p-8 text-center hover:border-blue-500 transition-colors bg-slate-50/50 relative">
					<input
						type="file"
						multiple
						accept=".jpg,.jpeg,.png,.webp,.pdf"
						onChange={handleFileChange}
						disabled={!isOnline}
						className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
					/>
					<div className="space-y-2 pointer-events-none">
						<div className="mx-auto w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-xl">
							↑
						</div>
						<p className="text-sm font-medium text-slate-700">
							Click to upload or drag and drop
						</p>
						<p className="text-xs text-slate-400">PNG, JPG, WEBP or PDF</p>
					</div>
				</div>

				{selectedFile && selectedFile.length > 0 && (
					<div className="space-y-2">
						{selectedFile.map((file, index) => (
							<div
								key={`${file.name}-${index}`}
								className="flex items-center justify-between bg-slate-50 border border-slate-100 px-3 py-3 rounded-lg text-sm"
							>
								{/* RESPONSIVE FIX 3: min-w-0 prevents flexbox from blowing out screen width on long filenames */}
								<span className="font-medium text-slate-700 truncate flex-1 min-w-0 mr-2">
									{file.name}
								</span>

								<span className="text-xs text-slate-400 whitespace-nowrap shrink-0">
									{(file.size / 1024 / 1024).toFixed(2)} MB
								</span>
								<button
									type="button"
									onClick={() => {
										setSelectedFile((prevFiles) => prevFiles?.filter((_, i) => i !== index) ?? null);
									}}
									aria-label={`Remove ${file.name}`}
									title="Remove receipt"
									className="ml-2 sm:ml-3 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-transparent text-slate-400 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-1"
								>
									<FontAwesomeIcon icon={faTrash} className="h-3.5 w-3.5" aria-hidden="true" />
								</button>
							</div>
						))}
					</div>
				)}

				<button
					onClick={handleUpload}
					disabled={!selectedFile?.length || loading || !isOnline}
					className="w-full py-3 px-4 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm"
				>
					{loading ? (
						<span className="flex items-center justify-center">
							<svg className="animate-spin mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
								<circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
								<path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
							</svg>
							Processing Receipt...
						</span>
					) : (
						"Process Receipt"
					)}
				</button>
				{!isOnline && (
					<div className="absolute inset-0 z-10 flex items-center justify-center rounded-xl bg-white/80 p-6 text-center backdrop-blur-sm">
						<p className="rounded-lg border border-red-200 bg-white px-5 py-4 font-semibold text-red-600 shadow-sm" role="status">
							No internet connection to process this receipt with Google Gemini.
						</p>
					</div>
				)}
				</div>

				<BackToOptions onBack={onBackToOptions} />

				{children}
			</div>
		</div>
	);
}
