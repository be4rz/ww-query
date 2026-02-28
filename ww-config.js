export default {
    editor: {
        label: {
            en: 'Query',
            fr: 'Requête',
        },
        icon: 'data',
        bubble: {
            icon: 'data',
        },
        customSettingsPropertiesOrder: [
            'queryKey',
            'endpoint',
            'params',
            ['method', 'contentType'],
            'headers',
            'body',
            ['staleTime', 'cacheTime'],
            ['refetchInterval', 'refetchOnWindowFocus'],
            'enabled',
        ],
    },
    triggerEvents: [
        {
            name: 'onSuccess',
            label: { en: 'On success' },
            event: { data: null },
        },
        {
            name: 'onError',
            label: { en: 'On error' },
            event: { error: null },
        },
        {
            name: 'onSettled',
            label: { en: 'On settled' },
            event: { data: null, error: null },
        },
    ],
    actions: [
        {
            label: 'Refetch',
            action: 'refetch',
        },
        {
            label: 'Invalidate',
            action: 'invalidate',
        },
    ],
    properties: {
        queryKey: {
            label: { en: 'Query key' },
            type: 'Text',
            section: 'settings',
            bindable: true,
            defaultValue: '',
            /* wwEditor:start */
            bindingValidation: {
                type: 'string',
                tooltip:
                    'The cache family name for this query (e.g. "posts", "users"). All param variations share this key. Invalidating this key clears all cached variations.',
            },
            /* wwEditor:end */
        },
        endpoint: {
            label: { en: 'Endpoint URL' },
            type: 'Text',
            section: 'settings',
            bindable: true,
            defaultValue: '',
            /* wwEditor:start */
            bindingValidation: {
                type: 'string',
                tooltip: 'The base URL to fetch data from. Params will be appended as query string for GET requests. Example: "https://api.example.com/posts"',
            },
            /* wwEditor:end */
        },
        params: {
            label: { en: 'Query params' },
            type: 'Object',
            section: 'settings',
            bindable: true,
            defaultValue: {},
            /* wwEditor:start */
            bindingValidation: {
                type: 'object',
                tooltip:
                    'Query parameters object. For GET: appended as query string (?status=active&page=2). For POST: merged into request body. Different params create separate cache entries under the same query key family. Example: { "status": "active", "limit": 10 }',
            },
            /* wwEditor:end */
        },
        method: {
            label: { en: 'HTTP Method' },
            type: 'TextSelect',
            section: 'settings',
            options: {
                options: [
                    { value: 'GET', label: { en: 'GET' } },
                    { value: 'POST', label: { en: 'POST' } },
                    { value: 'PUT', label: { en: 'PUT' } },
                    { value: 'PATCH', label: { en: 'PATCH' } },
                    { value: 'DELETE', label: { en: 'DELETE' } },
                ],
            },
            defaultValue: 'GET',
        },
        contentType: {
            label: { en: 'Content type' },
            type: 'TextSelect',
            section: 'settings',
            options: {
                options: [
                    { value: 'application/json', label: { en: 'JSON' } },
                    { value: 'application/x-www-form-urlencoded', label: { en: 'Form URL Encoded' } },
                    { value: 'multipart/form-data', label: { en: 'Multipart Form Data' } },
                ],
            },
            defaultValue: 'application/json',
            hidden: content => content.method === 'GET',
        },
        headers: {
            label: { en: 'Headers' },
            type: 'Object',
            section: 'settings',
            bindable: true,
            defaultValue: {},
            /* wwEditor:start */
            bindingValidation: {
                type: 'object',
                tooltip:
                    'An object of HTTP headers to send with the request. Example: { "Authorization": "Bearer token123" }',
            },
            /* wwEditor:end */
        },
        body: {
            label: { en: 'Request body' },
            type: 'Object',
            section: 'settings',
            bindable: true,
            defaultValue: null,
            hidden: content => content.method === 'GET',
            /* wwEditor:start */
            bindingValidation: {
                type: 'object',
                tooltip: 'The request body to send (for POST/PUT/PATCH). Must be a JSON-serializable object.',
            },
            /* wwEditor:end */
        },
        staleTime: {
            label: { en: 'Stale time (ms)' },
            type: 'Number',
            section: 'settings',
            bindable: true,
            defaultValue: 0,
            options: {
                min: 0,
                step: 1000,
            },
            /* wwEditor:start */
            bindingValidation: {
                type: 'number',
                tooltip:
                    'Time in milliseconds that data is considered fresh. During this time, the component will return cached data without refetching. 0 = always refetch. Default: 0',
            },
            /* wwEditor:end */
        },
        cacheTime: {
            label: { en: 'Cache time (ms)' },
            type: 'Number',
            section: 'settings',
            bindable: true,
            defaultValue: 300000,
            options: {
                min: 0,
                step: 1000,
            },
            /* wwEditor:start */
            bindingValidation: {
                type: 'number',
                tooltip:
                    'Time in milliseconds that unused cache entries are kept in memory before being garbage collected. Default: 300000 (5 minutes)',
            },
            /* wwEditor:end */
        },
        refetchInterval: {
            label: { en: 'Refetch interval (ms)' },
            type: 'Number',
            section: 'settings',
            bindable: true,
            defaultValue: 0,
            options: {
                min: 0,
                step: 1000,
            },
            /* wwEditor:start */
            bindingValidation: {
                type: 'number',
                tooltip:
                    'Automatically refetch every N milliseconds. 0 = disabled. Example: 30000 for every 30 seconds.',
            },
            /* wwEditor:end */
        },
        refetchOnWindowFocus: {
            label: { en: 'Refetch on window focus' },
            type: 'OnOff',
            section: 'settings',
            bindable: true,
            defaultValue: true,
            /* wwEditor:start */
            bindingValidation: {
                type: 'boolean',
                tooltip:
                    'If enabled, the query will refetch when the browser tab becomes visible again (if data is stale).',
            },
            /* wwEditor:end */
        },
        enabled: {
            label: { en: 'Enabled' },
            type: 'OnOff',
            section: 'settings',
            bindable: true,
            defaultValue: true,
            /* wwEditor:start */
            bindingValidation: {
                type: 'boolean',
                tooltip:
                    'If disabled, the query will not automatically fetch. Useful for dependent queries that should only run when a condition is met.',
            },
            /* wwEditor:end */
        },
    },
};
