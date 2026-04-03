class Charts {
	constructor(options) {
		let _self = this;
		this.data_pile = options;
	}
	
	setCookiesLibrary(c_obj){
		this.cookies = new c_obj;
	}
	
	setChartLibrary(c_obj){
		this.chart_lib = c_obj;
	}
	
	setCustomChartPeriod( start_time, end_time ) {
		this.cookies.setCookie("chart-period", [start_time, end_time]);
		document.location.reload();
	}
	
	clearCustomChartPeriod(){
		this.cookies.deleteCookie("chart-period");
		document.location.reload();
	}
	
	init(){
		let lineChartData = {
			labels: this.data_pile.chart_data.labels,
			datasets: [{
				label: this.data_pile.dataset_label,
				borderColor: window.chartColors.red,
				backgroundColor: window.chartColors.red,
				borderWidth:1,  
				radius:1,
				fill: false,
				data: this.data_pile.chart_data.values,
				yAxisID: 'y-axis-1',
			}]
		};
		
		let scalesOptions = {
			yAxes: [{
				type: 'linear', // only linear but allow scale type registration. This allows extensions to exist solely for log scale for instance
				display: true,
				position: 'left',
				id: 'y-axis-1',
				ticks: this.data_pile.ticks_options
			}]
		}
		
		if ( this.data_pile.chart_data.prices.length > 0 ) {
			lineChartData.datasets.push({
				label: 'Цена',
				borderColor: window.chartColors.blue,
				backgroundColor: window.chartColors.blue,
				fill: false,
				data: this.data_pile.chart_data.prices,
				yAxisID: 'y-axis-2',
				ticks: this.data_pile.ticks_options,
				borderWidth:1,  
				radius:1,
				lineTension: 0
			})
			
			scalesOptions.yAxes.push(
				{
					type: 'linear', // only linear but allow scale type registration. This allows extensions to exist solely for log scale for instance
					display: true,
					position: 'right',
					id: 'y-axis-2',
					gridLines: {
						drawOnChartArea: false, // only want the grid lines for one axis to show up
					},
				}
			)
		}

		var ctx = document.getElementById(this.data_pile.dom_element_id).getContext('2d');
		window.myLine = this.chart_lib.Line(ctx, {
			data: lineChartData,
			options: {
				responsive: true,
				hoverMode: 'index',
				stacked: false,
				title: {
					display: true,
					text: metricName + ' ' + metricNamePrice
				},
				scales: scalesOptions
			}
		});
		//window.myLine.global.elements.rectangle.borderWidth = 2;
	}
	
	
}
