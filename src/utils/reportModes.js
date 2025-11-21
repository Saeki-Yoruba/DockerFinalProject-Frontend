const modesConfig = {
    day: {
        label: "單日營收",
        fields: [
            { name: "date", type: "date", label: "日期" }
        ],
        endpoint: (filters) => `/analytics/daily/${filters.date}`
    },
    range: {
        label: "日期區間",
        fields: [
            { name: "startDate", type: "date", label: "起始日期" },
            { name: "endDate", type: "date", label: "結束日期" }
        ],
        endpoint: (filters) => ({
            url: "/analytics/daily/search",
            body: { ...filters, mode: "range" }
        })
    }
};

export default modesConfig;
