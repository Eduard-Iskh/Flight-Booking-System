import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from "react-router-dom";
import qs from 'qs';
import dayjs, { Dayjs } from 'dayjs';

import GatewayRequests from '../../requests/GatewayRequests';
import AuthService from '../../services/AuthService';
import GatewayService from '../../services/GatewayService';
import { SortFlights } from '../../enums/SortFlights';
import { IFlight } from '../../interfaces/Flight/IFlight';
import { IFilterFlight } from '../../interfaces/Flight/IFilterFlight';
import { IPrivilege } from '../../interfaces/Bonus/IPrivilege';


export function useFlightsTable() {
	const parseDateParam = (value: unknown): Dayjs | null => {
		if (typeof value !== 'string' || !value) {
			return null;
		}

		const parsed = dayjs(value);
		return parsed.isValid() ? parsed : null;
	};

	const parseNumberParam = (value: unknown, fallback: number) => {
		const parsed = typeof value === 'string' ? Number(value) : Number.NaN;
		return Number.isFinite(parsed) && parsed >= 0 ? parsed : fallback;
	};

	let filterTableInitValue: IFilterFlight;
	let sortTableInitValue: SortFlights;
	let pageInitValue;
	let rowsPerPageInitValue;

	if (window.location.search) {
		const params = qs.parse(window.location.search.substring(1));

		filterTableInitValue = {
			flightNumber: typeof params.flightNumber === 'string' ? params.flightNumber : undefined,
			fromAirport: typeof params.fromAirport === 'string' ? params.fromAirport : undefined,
			toAirport: typeof params.toAirport === 'string' ? params.toAirport : undefined,
			minDate: parseDateParam(params.minDate),
			maxDate: parseDateParam(params.maxDate),
			minPrice: typeof params.minPrice === 'string' ? Number(params.minPrice) : undefined,
			maxPrice: typeof params.maxPrice === 'string' ? Number(params.maxPrice) : undefined,
		};
			pageInitValue = parseNumberParam(params.page, 0);
			rowsPerPageInitValue = parseNumberParam(params.rowsPerPage, 10);
		sortTableInitValue = (Object.values(SortFlights)).find(obj => obj === params.sortTable) ?? SortFlights.IdAsc;
	} else {
		filterTableInitValue = {};
		pageInitValue = 0;
		rowsPerPageInitValue = 10;
		sortTableInitValue = SortFlights.IdAsc;
	}

	const [flights, setFlights] = useState<IFlight[]>([]);
	const [amountFlights, setAmountFlights] = useState(0);
	const [page, setPage] = useState(pageInitValue);
	const [rowsPerPage, setRowsPerPage] = useState(rowsPerPageInitValue);
	const [sortTable, setSortTable] = useState(sortTableInitValue);
	const [filterTable, setFilterTable] = useState<IFilterFlight>(filterTableInitValue);
	const [privilege, setPrivilege] = useState<IPrivilege | null>(null);
	const [error, setError] = useState(false);
	const navigate = useNavigate();

	const handleChangePage = (
		event: React.MouseEvent<HTMLButtonElement> | null, 
		newPage: number
	) => {
		setPage(newPage);
	};

	const handleChangeRowsPerPage = (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

	const handleChangeSort = (value: SortFlights) => {
		setSortTable(value);
	};

	const handleChangeFilter = (value: IFilterFlight) => {
		setFilterTable(value);
		setPage(0);
	};

	const fetchFlights = useCallback(async () => {
		const response = await GatewayRequests.getListOfFlights(page, rowsPerPage, sortTable, filterTable);
		if (response) {
			setError(false);
			setFlights(response.data.items);
			setAmountFlights(response.data.totalElements);
		} else {
			setError(true);
			setFlights([]);
			setAmountFlights(0);
		}
	}, [page, rowsPerPage, sortTable, filterTable]);

	const fetchPrivilege = useCallback(async () => {
		if (AuthService.isAuth()) {
			const response = await GatewayService.getUserInformation();
			if (response) {
				setPrivilege(response.data.privilege);
			} else {
				setPrivilege(null);
			}
		}
	}, []);

	const handleUpdateTable = useCallback(async () => {
		await fetchFlights();
		await fetchPrivilege();
	}, [fetchFlights, fetchPrivilege]);

	const handleUpdatePrivilege = useCallback(async () => {
		await fetchPrivilege();
	}, [fetchPrivilege]);

	const {
		flightNumber,
		fromAirport,
		toAirport,
		minDate,
		maxDate,
		minPrice,
		maxPrice,
	} = filterTable;

	const formatDateParam = (value: Dayjs | null | undefined) => {
		if (!value || !value.isValid()) {
			return undefined;
		}

		return value.format('YYYY-MM-DDTHH:mm:ss');
	};

	useEffect(() => {
		const queryString = qs.stringify({
			flightNumber,
			fromAirport,
			toAirport,
			minDate: formatDateParam(minDate),
			maxDate: formatDateParam(maxDate),
			minPrice,
			maxPrice,
			page,
			rowsPerPage,
			sortTable,
		});
		navigate(`?${queryString}`);

		fetchFlights();
	}, [
		fetchFlights,
		flightNumber,
		fromAirport,
		toAirport,
		minDate,
		maxDate,
		minPrice,
		maxPrice,
		navigate,
		page,
		rowsPerPage,
		sortTable,
	]);

	useEffect(() => {
		fetchPrivilege();
	}, [fetchPrivilege]);

	return { 
		privilege,
		flights,
		amountFlights,
		sortTable, 
		filterTable,
		page, 
		rowsPerPage,
		error,
		handleUpdatePrivilege,
		handleUpdateTable,
		handleChangePage, 
		handleChangeRowsPerPage,
		handleChangeSort,
		handleChangeFilter,
	};
};
