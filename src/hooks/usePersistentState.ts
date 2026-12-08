import { useEffect, useState, type Dispatch, type SetStateAction } from "react";

export default function usePersistentState<T>(
	key: string,
	initialValue: T,
): [T, Dispatch<SetStateAction<T>>] {
	const [value, setValue] = useState<T>(() => {
		try {
			const storedValue = localStorage.getItem(key);
			return storedValue === null ? initialValue : JSON.parse(storedValue) as T;
		} catch (error) {
			console.error(`Failed to restore saved state for "${key}":`, error);
			return initialValue;
		}
	});

	useEffect(() => {
		try {
			localStorage.setItem(key, JSON.stringify(value));
		} catch (error) {
			console.error(`Failed to save state for "${key}":`, error);
		}
	}, [key, value]);

	return [value, setValue];
}
