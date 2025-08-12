document.addEventListener("DOMContentLoaded", function () {
    const data = [
        { category: "A", month: "Jan", value: 30 },
        { category: "A", month: "Feb", value: 50 },
        { category: "A", month: "Mar", value: 40 },
        { category: "B", month: "Jan", value: 20 },
        { category: "B", month: "Feb", value: 60 },
        { category: "B", month: "Mar", value: 35 }
    ];

    const categories = [...new Set(data.map(d => d.category))];
    const filterSelect = d3.select("#categoryFilter");
    filterSelect.selectAll("option")
        .data(categories)
        .enter()
        .append("option")
        .text(d => d)
        .attr("value", d => d);

    function updateCharts(category) {
        const filtered = data.filter(d => d.category === category);

        // ==== Bar Chart ====
        const barSvg = d3.select("#barChart");
        barSvg.selectAll("*").remove();
        const x = d3.scaleBand().domain(filtered.map(d => d.month)).range([0, 350]).padding(0.2);
        const y = d3.scaleLinear().domain([0, d3.max(filtered, d => d.value)]).range([250, 0]);
        barSvg.append("g").attr("transform", "translate(40,250)").call(d3.axisBottom(x));
        barSvg.append("g").attr("transform", "translate(40,0)").call(d3.axisLeft(y));
        barSvg.selectAll("rect")
            .data(filtered)
            .enter()
            .append("rect")
            .attr("x", d => 40 + x(d.month))
            .attr("y", d => y(d.value))
            .attr("width", x.bandwidth())
            .attr("height", d => 250 - y(d.value))
            .attr("fill", "steelblue");

        // ==== Pie Chart ====
        const pieSvg = d3.select("#pieChart");
        pieSvg.selectAll("*").remove();
        const pie = d3.pie().value(d => d.value)(filtered);
        const arc = d3.arc().innerRadius(0).outerRadius(100);
        const pieGroup = pieSvg.append("g").attr("transform", "translate(150,150)");
        pieGroup.selectAll("path")
            .data(pie)
            .enter()
            .append("path")
            .attr("d", arc)
            .attr("fill", (d, i) => d3.schemeCategory10[i]);

        // ==== Line Chart ====
        const lineSvg = d3.select("#lineChart");
        lineSvg.selectAll("*").remove();
        const xLine = d3.scalePoint().domain(filtered.map(d => d.month)).range([0, 350]);
        const yLine = d3.scaleLinear().domain([0, d3.max(filtered, d => d.value)]).range([250, 0]);
        const line = d3.line().x(d => xLine(d.month)).y(d => yLine(d.value));
        lineSvg.append("g").attr("transform", "translate(40,250)").call(d3.axisBottom(xLine));
        lineSvg.append("g").attr("transform", "translate(40,0)").call(d3.axisLeft(yLine));
        lineSvg.append("path")
            .datum(filtered)
            .attr("fill", "none")
            .attr("stroke", "green")
            .attr("stroke-width", 2)
            .attr("d", line)
            .attr("transform", "translate(40,0)");
    }

    filterSelect.on("change", function () {
        updateCharts(this.value);
    });

    // Initialize with first category
    updateCharts(categories[0]);
});
