import axios from "axios";
import { Dayjs } from "dayjs";

import { SortFlights } from "../enums/SortFlights";
import { IFilterFlight } from "../interfaces/Flight/IFilterFlight";
import { IPaginationFlight } from "../interfaces/Flight/IPaginationFlight";
import { config } from "../config";


const baseRequestURL = 
	`http://${config.server.gateway.host}:${config.server.gateway.port}/api/v1`;


const GatewayRequests = {
	formatDateParam(value: Dayjs | null | undefined) {
		if (!value || !value.isValid()) {
			return undefined;
		}

		return value.format('YYYY-MM-DDTHH:mm:ss');
	},

	async getListOfFlights(
		page: number, 
		size: number, 
		sortField: SortFlights, 
		filterTable: IFilterFlight,
	) {
			try {
				return await axios.get<IPaginationFlight>(
					`${baseRequestURL}/flights`,
					{
						params: {
							page: page + 1,
							size,
							sort: sortField,
							flightNumber: filterTable.flightNumber || undefined,
							fromAirport: filterTable.fromAirport || undefined,
							toAirport: filterTable.toAirport || undefined,
							minDatetime: this.formatDateParam(filterTable.minDate),
							maxDatetime: this.formatDateParam(filterTable.maxDate),
							minPrice: filterTable.minPrice,
							maxPrice: filterTable.maxPrice,
						},
					},
				);
			} catch {
				console.log("Gateway: getListOfFlights network error");
			}
	},
};

export default GatewayRequests;
