<template>
    <!-- Invisible wrapper — renders children via slot -->
    <div class="ww-query" style="display: contents">
        <slot />
    </div>
</template>

<script>
import { ref, watch, onMounted, onBeforeUnmount, computed } from 'vue';
import { QueryObserver } from './core/QueryObserver.js';
import { getQueryCache } from './core/QueryCache.js';
import { hashKey } from './core/utils.js';

export default {
    props: {
        content: { type: Object, required: true },
        uid: { type: String, required: true },
        /* wwEditor:start */
        wwEditorState: { type: Object, required: true },
        /* wwEditor:end */
    },
    emits: ['trigger-event', 'update:content:effect'],
    setup(props, { emit, expose }) {
        // --- Reactive state ---
        const data = ref(undefined);
        const error = ref(null);
        const isLoading = ref(false);
        const isFetching = ref(false);
        const isStale = ref(true);
        const isSuccess = ref(false);
        const isError = ref(false);
        const status = ref('idle');
        const fetchedAt = ref(0);

        let observer = null;

        // --- Build fetch function from props ---
        function buildFetchFn() {
            return async () => {
                const endpoint = props.content.endpoint;
                if (!endpoint) {
                    throw new Error('[ww-query] No endpoint URL configured');
                }

                const method = props.content.method || 'GET';
                const headers = {
                    ...(props.content.headers || {}),
                };

                const fetchOptions = {
                    method,
                    headers,
                };

                // Add body for non-GET requests
                if (method !== 'GET' && props.content.body) {
                    const contentType = props.content.contentType || 'application/json';
                    headers['Content-Type'] = contentType;

                    if (contentType === 'application/json') {
                        fetchOptions.body = JSON.stringify(props.content.body);
                    } else if (contentType === 'application/x-www-form-urlencoded') {
                        fetchOptions.body = new URLSearchParams(props.content.body).toString();
                    } else {
                        // multipart/form-data — let browser set boundary
                        delete headers['Content-Type'];
                        const formData = new FormData();
                        for (const [key, val] of Object.entries(props.content.body)) {
                            formData.append(key, val);
                        }
                        fetchOptions.body = formData;
                    }
                }

                const response = await fetch(endpoint, fetchOptions);

                if (!response.ok) {
                    const errorBody = await response.text().catch(() => '');
                    throw new Error(
                        `[ww-query] HTTP ${response.status}: ${response.statusText}${errorBody ? ` — ${errorBody}` : ''}`
                    );
                }

                // Try to parse as JSON, fall back to text
                const contentTypeHeader = response.headers.get('content-type') || '';
                if (contentTypeHeader.includes('application/json')) {
                    return response.json();
                }
                return response.text();
            };
        }

        // --- State change handler ---
        function handleStateChange(state) {
            data.value = state.data !== undefined ? state.data : null;
            error.value = state.error;
            isLoading.value = state.isLoading;
            isFetching.value = state.isFetching;
            isStale.value = state.isStale;
            isSuccess.value = state.isSuccess;
            isError.value = state.isError;
            status.value = state.status;
            fetchedAt.value = state.fetchedAt;

            // Expose variables to WeWeb binding system
            emit('update:content:effect', {
                data: data.value,
                error: error.value
                    ? { message: error.value.message || String(error.value) }
                    : null,
                isLoading: isLoading.value,
                isFetching: isFetching.value,
                isStale: isStale.value,
                isSuccess: isSuccess.value,
                isError: isError.value,
                status: status.value,
                fetchedAt: fetchedAt.value,
            });
        }

        // --- Create/recreate observer ---
        function createObserver() {
            // Destroy previous observer
            if (observer) {
                observer.unmount();
                observer = null;
            }

            const queryKey = props.content.queryKey;
            const endpoint = props.content.endpoint;

            // Don't create observer without a key and endpoint
            if (!queryKey || !endpoint) {
                return;
            }

            observer = new QueryObserver({
                queryKey,
                fetchFn: buildFetchFn(),
                staleTime: props.content.staleTime ?? 0,
                cacheTime: props.content.cacheTime ?? 300000,
                refetchInterval: props.content.refetchInterval ?? 0,
                refetchOnWindowFocus: props.content.refetchOnWindowFocus ?? true,
                enabled: props.content.enabled ?? true,
                onChange: handleStateChange,
                onSuccess: (resultData) => {
                    emit('trigger-event', {
                        name: 'onSuccess',
                        event: { data: resultData },
                    });
                },
                onError: (err) => {
                    emit('trigger-event', {
                        name: 'onError',
                        event: { error: { message: err.message || String(err) } },
                    });
                },
                onSettled: ({ data: resultData, error: resultError }) => {
                    emit('trigger-event', {
                        name: 'onSettled',
                        event: {
                            data: resultData,
                            error: resultError
                                ? { message: resultError.message || String(resultError) }
                                : null,
                        },
                    });
                },
            });

            observer.mount();
        }

        // --- Component actions (callable from WeWeb workflows) ---
        function refetch() {
            if (observer) {
                return observer.refetch();
            }
        }

        function invalidate() {
            if (observer) {
                observer.invalidate();
            }
        }

        // Expose actions for WeWeb's "Execute component action"
        expose({ refetch, invalidate });

        // --- Lifecycle ---
        onMounted(() => {
            createObserver();
        });

        onBeforeUnmount(() => {
            if (observer) {
                observer.unmount();
                observer = null;
            }
        });

        // --- Watchers: recreate observer when key props change ---
        watch(
            () => [props.content.queryKey, props.content.endpoint],
            () => {
                createObserver();
            }
        );

        // Update observer options for non-key prop changes
        watch(
            () => [
                props.content.staleTime,
                props.content.cacheTime,
                props.content.refetchInterval,
                props.content.refetchOnWindowFocus,
                props.content.enabled,
                props.content.method,
                props.content.headers,
                props.content.body,
            ],
            () => {
                if (observer) {
                    observer.updateOptions({
                        fetchFn: buildFetchFn(),
                        staleTime: props.content.staleTime ?? 0,
                        cacheTime: props.content.cacheTime ?? 300000,
                        refetchInterval: props.content.refetchInterval ?? 0,
                        refetchOnWindowFocus: props.content.refetchOnWindowFocus ?? true,
                        enabled: props.content.enabled ?? true,
                    });
                }
            }
        );

        return {
            data,
            error,
            isLoading,
            isFetching,
            isStale,
            isSuccess,
            isError,
            status,
            fetchedAt,
            refetch,
            invalidate,
        };
    },
};
</script>
