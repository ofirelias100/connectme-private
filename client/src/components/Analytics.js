import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';

function Analytics({ token }) {
  const barChartRef = useRef(null);
  const pieChartRef = useRef(null);

  useEffect(() => {
    fetch('/api/posts/analytics', { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.json())
      .then(data => {
        renderBarChart(data.monthlyPosts);
        renderPieChart(data.groupSizes);
      })
      .catch(err => console.error('Analytics fetch error:', err));
  }, [token]);

  const renderBarChart = (data) => {
    if (!data || !data.length) return;
    const container = barChartRef.current;
    d3.select(container).selectAll('*').remove();

    const margin = { top: 30, right: 30, bottom: 50, left: 50 };
    const width = 600 - margin.left - margin.right;
    const height = 350 - margin.top - margin.bottom;

    const totalW = width + margin.left + margin.right;
    const totalH = height + margin.top + margin.bottom;
    const svg = d3.select(container)
      .append('svg')
      .attr('viewBox', `0 0 ${totalW} ${totalH}`)
      .attr('preserveAspectRatio', 'xMidYMid meet')
      .attr('width', '100%')
      .style('max-width', `${totalW}px`)
      .style('height', 'auto')
      .append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    const formatted = data.map(d => ({
      label: `${d._id.year}-${String(d._id.month).padStart(2, '0')}`,
      count: d.count
    }));

    const x = d3.scaleBand().domain(formatted.map(d => d.label)).range([0, width]).padding(0.3);
    const y = d3.scaleLinear().domain([0, d3.max(formatted, d => d.count)]).nice().range([height, 0]);

    svg.append('g').attr('transform', `translate(0,${height})`).call(d3.axisBottom(x))
      .selectAll('text').attr('transform', 'rotate(-30)').style('text-anchor', 'end');
    svg.append('g').call(d3.axisLeft(y));

    svg.selectAll('.bar')
      .data(formatted)
      .join('rect')
      .attr('class', 'bar')
      .attr('x', d => x(d.label))
      .attr('y', d => y(d.count))
      .attr('width', x.bandwidth())
      .attr('height', d => height - y(d.count))
      .attr('fill', '#4f46e5')
      .attr('rx', 4);

    svg.append('text')
      .attr('x', width / 2).attr('y', -10)
      .attr('text-anchor', 'middle')
      .style('font-size', '14px').style('font-weight', 'bold')
      .text('Posts Per Month');
  };

  const renderPieChart = (data) => {
    if (!data || !data.length) return;
    const container = pieChartRef.current;
    d3.select(container).selectAll('*').remove();

    const width = 400, height = 400, radius = Math.min(width, height) / 2 - 20;

    const svg = d3.select(container)
      .append('svg')
      .attr('viewBox', `0 0 ${width} ${height}`)
      .attr('preserveAspectRatio', 'xMidYMid meet')
      .attr('width', '100%')
      .style('max-width', `${width}px`)
      .style('height', 'auto')
      .append('g')
      .attr('transform', `translate(${width / 2},${height / 2})`);

    const color = d3.scaleOrdinal(d3.schemeTableau10);
    const pie = d3.pie().value(d => d.memberCount);
    const arc = d3.arc().innerRadius(60).outerRadius(radius);

    const arcs = svg.selectAll('.arc')
      .data(pie(data))
      .join('g')
      .attr('class', 'arc');

    arcs.append('path')
      .attr('d', arc)
      .attr('fill', (d, i) => color(i))
      .attr('stroke', '#fff')
      .attr('stroke-width', 2);

    arcs.append('text')
      .attr('transform', d => `translate(${arc.centroid(d)})`)
      .attr('text-anchor', 'middle')
      .style('font-size', '11px')
      .style('fill', '#fff')
      .text(d => d.data.title.substring(0, 12));

    svg.append('text')
      .attr('text-anchor', 'middle').attr('y', -radius - 10)
      .style('font-size', '14px').style('font-weight', 'bold')
      .text('Group Size Distribution');
  };

  return (
    <div className="analytics-page">
      <h2>Platform Analytics</h2>
      <div className="charts-container">
        <div className="chart-wrapper">
          <div ref={barChartRef} className="chart" />
        </div>
        <div className="chart-wrapper">
          <div ref={pieChartRef} className="chart" />
        </div>
      </div>
    </div>
  );
}

export default Analytics;
