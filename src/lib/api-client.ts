
interface ApiRequestOptions extends RequestInit {
    data?: any;
}

export class ApiClient {
    private static async request<T>(endpoint: string, options: ApiRequestOptions = {}): Promise<T> {
        const { data, headers, ...customConfig } = options;

        const config: RequestInit = {
            ...customConfig,
            headers: {
                'Content-Type': 'application/json',
                ...headers,
            },
        };

        if (data) {
            config.body = JSON.stringify(data);
        }

        const response = await fetch(`/api${endpoint}`, config);

        if (!response.ok) {
            let errorMessage = 'Unknown failed';
            try {
                const errorData = await response.json();
                errorMessage = errorData.error || response.statusText;
            } catch (jsonError) {
                // If JSON parsing fails, try reading as text (might be HTML error page)
                const textError = await response.text();
                // Log detailed error for debugging
                console.error(`[API Error] ${response.status} ${response.url}`, textError);
                errorMessage = `${response.status} ${response.statusText}: ${textError.slice(0, 100)}`;
            }
            throw new Error(errorMessage);
        }

        return response.json();
    }

    static get<T>(endpoint: string, options: ApiRequestOptions = {}) {
        return this.request<T>(endpoint, { ...options, method: 'GET' });
    }

    static post<T>(endpoint: string, data: any, options: ApiRequestOptions = {}) {
        return this.request<T>(endpoint, { ...options, method: 'POST', data });
    }

    static patch<T>(endpoint: string, data: any, options: ApiRequestOptions = {}) {
        return this.request<T>(endpoint, { ...options, method: 'PATCH', data });
    }

    static delete<T>(endpoint: string, options: ApiRequestOptions = {}) {
        return this.request<T>(endpoint, { ...options, method: 'DELETE' });
    }
}
