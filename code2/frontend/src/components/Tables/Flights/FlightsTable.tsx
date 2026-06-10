import "../Tables.css";
import { TablePagination } from '../TablePagination';
import { DataLoadError } from "../../DataLoadError/DataLoadError";
import { PurchaseInfoWindow } from "../../ModalWindows/PurchaseInfoWindow";
import { FilterFlightsWindow } from "../../ModalWindows/FilterFlightsWindow";
import { ITicketResponse } from "../../../interfaces/Ticket/ITicketResponse";
import { IUser } from '../../../interfaces/User/IUser';
import { SortFlights } from "../../../enums/SortFlights";
import { usePurchaseInfoWindow } from "../../../hooks/useWindows/usePurchaseInfoWindow";
import { useFlightsTable } from "../../../hooks/useTables/useFlightsTable";
import { useFilterFlightsWindow } from "../../../hooks/useWindows/useFilterFlightsWindow";
import { useFilterFlightsIcon } from "../../../hooks/useIcons/useFilterFlightsIcon";
import { FlightsCard } from "./FlightsCard";
import { FilterIcon } from "../../Icons/FilterIcon";


interface FlightsTableProps {
	openMiniDrawer: boolean
	user: IUser | null
}

export function FlightsTable({ openMiniDrawer, user }: FlightsTableProps) {
	const { 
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
	} = useFlightsTable();

	const purchaseInfoWindow = usePurchaseInfoWindow();
	const filterFlightsWindow = useFilterFlightsWindow({ handleChangeFilter });
	const { active: filterActive } = useFilterFlightsIcon({ filterTable });

	return (
		<>
			<div className={`${openMiniDrawer ? "short-table-container" : "long-table-container"}`}>
				<div className="table">
					<div className="flex justify-between items-center gap-4 mb-2">
						<div>
							<div className="text-2xl font-semibold text-gray-700">Список полетов</div>
							<div className="text-sm text-gray-500">Окно фильтров открывается по кнопке справа</div>
						</div>

						<div className="flex flex-wrap items-center justify-end gap-2">
							<label className="flex items-center gap-2 text-sm font-medium text-slate-700">
								<span>Сортировка</span>
								<select
									value={ sortTable }
									onChange={ event => handleChangeSort(event.target.value as SortFlights) }
									className="rounded-xl border border-slate-200 bg-white px-3 py-2 shadow-sm"
								>
									<option value={ SortFlights.IdAsc }>По умолчанию</option>
									<option value={ SortFlights.FlightNumberAsc }>Номер: А-Я</option>
									<option value={ SortFlights.FlightNumberDesc }>Номер: Я-А</option>
									<option value={ SortFlights.FromAirportmAsc }>Откуда: А-Я</option>
									<option value={ SortFlights.FromAirportDesc }>Откуда: Я-А</option>
									<option value={ SortFlights.ToAirportmAsc }>Куда: А-Я</option>
									<option value={ SortFlights.ToAirportDesc }>Куда: Я-А</option>
									<option value={ SortFlights.DateAsc }>Дата: сначала ранние</option>
									<option value={ SortFlights.DateDesc }>Дата: сначала поздние</option>
									<option value={ SortFlights.PriceAsc }>Цена: по возрастанию</option>
									<option value={ SortFlights.PriceDesc }>Цена: по убыванию</option>
								</select>
							</label>

							<button
								type="button"
								onClick={ filterFlightsWindow.handleOpenWindow }
								className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-slate-200 shadow-sm hover:shadow-md transition-shadow"
							>
								<FilterIcon
									color="#197aca"
									selected={ filterActive }
									addClassName="py-1 px-1"
								/>
								<span className="text-sm font-medium text-slate-700">Фильтры</span>
							</button>
						</div>
					</div>

					<div className="rows-container">
						{ !error
							?	<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
									{ flights.map((flight) => 
											<FlightsCard 
												key={ flight.flightNumber }
												flight={ flight } 
												user={ user }
												privilege={ privilege }
												handleOpenPurchaseInfoWindow={ purchaseInfoWindow.handleOpenWindow }
												handleUpdatePrivilege={ handleUpdatePrivilege }
											/>
										)
									}
								</div>
							: <DataLoadError 
									handleUpdate={ handleUpdateTable }
								/>
						}
					</div>

					<TablePagination
						amountItems={ amountFlights }
						page={ page }
						handleChangePage={ handleChangePage }
						rowsPerPage={ rowsPerPage }
						handleChangeRowsPerPage={ handleChangeRowsPerPage }
					/>
				</div>
			</div>

			{ filterFlightsWindow.visibility &&
				<FilterFlightsWindow
					filterTable={ filterTable }
					onFilter={ filterFlightsWindow.handleSearch }
					onClose={ filterFlightsWindow.handleCloseWindow }
				/>
			}

			{ purchaseInfoWindow.visibility && 
				<PurchaseInfoWindow 
					ticket={ purchaseInfoWindow.ticket as ITicketResponse }
					onClose={ purchaseInfoWindow.handleCloseWindow }
				/>
			}
		</>
	)
}
