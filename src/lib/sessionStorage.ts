function accessSessionStorage<T>(access: (storage: Storage) => T): T | undefined {
    try {
        const storage = window.sessionStorage;
        return storage == null ? undefined : access(storage);
    } catch (error) {
        if (error instanceof DOMException && error.name === 'SecurityError') {
            return undefined;
        }
        throw error;
    }
}

// An unavailable session store returns undefined. A missing key returns null.
export function readSessionStorageItem(key: string): string | null | undefined {
    return accessSessionStorage((storage) => storage.getItem(key));
}

export function writeSessionStorageItem(key: string, value: string): boolean {
    return accessSessionStorage((storage) => {
        try {
            storage.setItem(key, value);
            return true;
        } catch (error) {
            if (error instanceof DOMException && error.name === 'QuotaExceededError') {
                return false;
            }
            throw error;
        }
    }) ?? false;
}

export function removeSessionStorageItem(key: string): void {
    accessSessionStorage((storage) => storage.removeItem(key));
}
