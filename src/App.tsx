import { useEffect, useState } from 'react'
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCamera, faKeyboard, faMoon, faSun, faCommentDots, faChartPie, faPlus } from "@fortawesome/free-solid-svg-icons";
import logo from './assets/expense-tracker-logo.png'
import './App.css'

import ReceiptScanner from './pages/ReceiptScanner'
import ManualEntry from "./pages/ManualEntry";
import SplitBill from './pages/SplitBill';
import ExpenseOverview from './pages/Overview'
import Footer from './pages/Footer';

import Popup from './components/Popup';
import Feedback from './components/Feedback';
import InstallPWAButton from './components/Install';
import usePersistentState from './hooks/usePersistentState';


function App() {
	const [activeView, setActiveView] = usePersistentState<'overview' | 'entry' | 'scan' | 'manual' | 'split' | 'feedback'>(
		"expense-tracker-active-view",
		"overview",
	);
	const [theme, setTheme] = useState<"light" | "dark">(() => {
		const savedTheme = localStorage.getItem("expense-tracker-theme");
		if (savedTheme === "light" || savedTheme === "dark") return savedTheme;
		return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
	});
	const [isOpen, setIsOpen] = useState<boolean>(() => {
		const dontShowAgain = localStorage.getItem("dashboard-update-popup-v5");
		return dontShowAgain !== "true"; // Show the popup if not set to "true"
	});

	useEffect(() => {
		document.documentElement.dataset.theme = theme;
		localStorage.setItem("expense-tracker-theme", theme);

		const preventZoom = (e: any) => {
			if (e.ctrlKey) {
				e.preventDefault();
			}
		};

		const preventPinch = (e: any) => {
			if (e.touches.length > 1) {
				e.preventDefault();
			}
		};

		const preventKeyboardZoom = (e: any) => {
			if (
				(e.ctrlKey || e.metaKey) &&
				["+", "-", "=", "0"].includes(e.key)
			) {
				e.preventDefault();
			}
		};

		window.addEventListener("wheel", preventZoom, {
		passive: false
		});

		window.addEventListener("touchmove", preventPinch, {
			passive: false
		});

		window.addEventListener("keydown", preventKeyboardZoom);

		return () => {
			window.removeEventListener("wheel", preventZoom);
			window.removeEventListener("touchmove", preventPinch);
			window.removeEventListener("keydown", preventKeyboardZoom);
		};
	}, [theme]);

	const toggleTheme = () => {
		setTheme((currentTheme) => currentTheme === "light" ? "dark" : "light");
	};

return (
		<div className="mx-auto max-w-4xl space-y-8 px-4 pb-28 pt-4 md:p-6 md:pb-28">
			<div>

				{/* notice popup */}
				<Popup
					open={isOpen}
					type="info"
					title="New Bottom Navigation"
					message="Use Overview to review expenses, Enter to scan a receipt or add one manually, and Split to divide a bill."
					onOk={() => setIsOpen(false)}
					showDontShowAgain={true}
					storageKey="dashboard-update-popup-v5"
				/>

				<div className="mx-2 lg:mx-auto grid w-fit grid-cols-[auto_auto] items-center">

					{/* Tittle and Theme Switcher Section */}
					<img src={logo} alt="Expense Tracker Logo" className="col-start-1 row-start-1 h-25 w-30 lg:h-45 lg:w-50" />
					<div className="relative col-start-2 row-start-1">

						<h1 className="whitespace-nowrap font-extrabold text-4xl pl-2 text-slate-900 sm:text-4xl lg:text-7xl lg:pl-4">
							Expense<br />Tracker
						</h1>

						<button
							type="button"
							onClick={toggleTheme}
							aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
							title={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
							aria-pressed={theme === "dark"}
							className={`absolute -right-14 bottom-0 inline-flex h-6 w-11 items-center rounded-full border p-0.5 transition-colors sm:-right-12 lg:-right-15 lg:h-7 lg:w-12 ${
								theme === "dark"
								? "border-blue-500 bg-blue-500"
								: "border-amber-300 bg-amber-200"
							}`}
						>
							<span
								className={`flex h-5 w-5 items-center justify-center rounded-full bg-white text-[10px] shadow-sm transition-transform lg:h-6 lg:w-6 ${
									theme === "dark" ? "translate-x-5 lg:translate-x-5" : "translate-x-0"
								}`}
							>
								<FontAwesomeIcon
									icon={theme === "light" ? faSun : faMoon}
									className={theme === "light" ? "text-amber-500" : "text-blue-500"}
									/>
							</span>
						</button>
					</div>
				</div>

				{/* Footer Section */}
				<div className="col-start-2 row-start-2 pl-26 lg:pl-84">
					<Footer />
				</div>
			</div>

			{/* install PWA button */}
			<div className="flex justify-center">
				<InstallPWAButton />
			</div>

			{/* main content section */}
			<main className="min-h-[40vh]">
				{activeView === 'overview' && (
					<div className="app-view-enter">
						<ExpenseOverview theme={theme} />
					</div>
				)}

				{activeView === 'entry' && (
					<div className="app-view-enter mx-auto max-w-xl rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
						<h2 className="text-xl font-bold text-slate-900">Choose a method</h2>
						<p className="mt-1 text-sm text-slate-500">How would you like to add this expense?</p>
						<div className="mt-5 grid gap-3 sm:grid-cols-2">
							<button
								type="button"
								onClick={() => setActiveView('scan')}
								className="flex items-center gap-3 rounded-xl border border-slate-200 p-4 text-left transition-colors hover:border-blue-500 hover:bg-blue-50"
							>
								<span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blue-100 text-blue-600">
									<FontAwesomeIcon icon={faCamera} />
								</span>
								<span>
									<span className="block font-semibold text-slate-900">Scan receipt</span>
									<span className="block text-xs text-slate-500">Upload for AI extraction</span>
								</span>
							</button>
							<button
								type="button"
								onClick={() => setActiveView('manual')}
								className="flex items-center gap-3 rounded-xl border border-slate-200 p-4 text-left transition-colors hover:border-blue-500 hover:bg-blue-50"
							>
								<span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blue-100 text-blue-600">
									<FontAwesomeIcon icon={faKeyboard} />
								</span>
								<span>
									<span className="block font-semibold text-slate-900">Manual entry</span>
									<span className="block text-xs text-slate-500">Enter expense details yourself</span>
								</span>
							</button>
							<button
								type="button"
								onClick={() => setActiveView('split')}
								className="flex items-center gap-3 rounded-xl border border-slate-200 p-4 text-left transition-colors hover:border-blue-500 hover:bg-blue-50"
							>
								<span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blue-100 text-blue-600">
									<FontAwesomeIcon icon={faKeyboard} />
								</span>
								<span>
									<span className="block font-semibold text-slate-900">Split bill</span>
									<span className="block text-xs text-slate-500">Split an expense with others</span>
								</span>
							</button>
						</div>
					</div>
				)}

				{activeView === 'scan' && (
					<div className="app-view-enter">
						<ReceiptScanner
							onReviewComplete={() => setActiveView('overview')}
							onBackToOptions={() => setActiveView('entry')}
						/>
					</div>
				)}

				{activeView === 'manual' && (
					<div className="app-view-enter">
						<ManualEntry
							onBackToOptions={() => setActiveView('entry')}
							onSaveComplete={() => setActiveView('overview')}
						/>
					</div>
				)}

				{activeView === 'split' && (
					<div className="app-view-enter">
						<SplitBill onBackToOptions={() => setActiveView('entry')} />
					</div>
				)}

				{activeView === 'feedback' && (
					<div className="app-view-enter">
						<Feedback
							isOpen={true}
							onClose={() => setActiveView('overview')}
						/>
					</div>
				)}
			</main>

			{/* navigation bar section */}
			<nav aria-label="Main navigation" className="app-bottom-nav fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 backdrop-blur-md">
				<div className="mx-auto flex h-16 max-w-4xl items-center justify-around px-4">
					<button
						type="button"
						onClick={() => setActiveView('overview')}
						aria-current={activeView === 'overview' ? 'page' : undefined}
						className={`app-nav-destination ${activeView === 'overview' ? 'app-nav-active' : ''}`}
					>
						<FontAwesomeIcon icon={faChartPie} className="text-lg" />
						<span>Overview</span>
					</button>

					<button
						type="button"
						onClick={() => setActiveView('entry')}
						aria-current={activeView === 'entry' || activeView === 'scan' || activeView === 'manual' || activeView === 'split' ? 'page' : undefined}
						className={`app-nav-enter ${activeView === 'entry' || activeView === 'scan' || activeView === 'manual' || activeView === 'split' ? 'app-nav-enter-active' : ''}`}
					>
						<span className="flex h-11 w-11 items-center justify-center rounded-full bg-blue-600 text-white shadow-md transition-transform hover:scale-105">
							<FontAwesomeIcon icon={faPlus} className="text-xl" />
						</span>
						<span>Select</span>
					</button>

					<button
						type="button"
						onClick={() => setActiveView('feedback')}
						aria-current={activeView === 'feedback' ? 'page' : undefined}
						className={`app-nav-destination ${activeView === 'feedback' ? 'app-nav-active' : ''}`}
					>
						<FontAwesomeIcon icon={faCommentDots} className="text-lg" />
						<span>Feedback</span>
					</button>
				</div>
				<div className="app-nav-safe-area" />
			</nav>
		</div>
	);
}

export default App
