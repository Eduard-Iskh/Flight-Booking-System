import time
import logging
from threading import Thread

import requests
from fastapi import status
from utils.settings import get_settings


logger = logging.getLogger(__name__)


class CircuitBreaker:
    gateway_settings = get_settings()["services"]["gateway"]

    _fail_statistic = {}
    _service_state = {}
    _waiter: Thread | None = None

    @staticmethod
    def send_request(
        url: str,
        http_method,  # noqa: ANN001
        headers: dict | None = None,
        data: dict | None = None,
        params=None,  # noqa: ANN001
        timeout: int = 5,
    ) -> requests.Response:
        resp = requests.Response()
        resp.status_code = status.HTTP_503_SERVICE_UNAVAILABLE
        if http_method is None:
            return resp

        host_url = url[url.find("://") + 3 :]
        host_url = host_url[: host_url.find("/")]

        state = CircuitBreaker._service_state.get(host_url)
        if state == "unavailable":
            logger.info("Service %s is unavailable", host_url)
            return resp

        request_headers = headers or {}
        request_data = data or {}

        for _ in range(
            CircuitBreaker.gateway_settings["max_num_of_fails"] + 1,
        ):
            try:
                resp = http_method(
                    url=url,
                    headers=request_headers,
                    json=request_data,
                    params=params,
                    timeout=timeout,
                )
                if resp.status_code < 500:  # noqa: PLR2004
                    CircuitBreaker._fail_statistic[host_url] = 0
                    return resp
            except requests.RequestException:
                fail_num = CircuitBreaker._fail_statistic.get(host_url)
                if fail_num is None:
                    CircuitBreaker._fail_statistic[host_url] = 1
                else:
                    CircuitBreaker._fail_statistic[host_url] += 1

        fail_num = CircuitBreaker._fail_statistic.get(host_url)
        if (
            fail_num is not None
            and fail_num > CircuitBreaker.gateway_settings["max_num_of_fails"]
        ):
            logger.warning("The number of failures for %s is overflow", host_url)

            CircuitBreaker._fail_statistic[host_url] = 0
            CircuitBreaker._service_state[host_url] = "unavailable"
            if CircuitBreaker._waiter is None:
                CircuitBreaker._waiter = Thread(
                    target=CircuitBreaker._wait_for_available,
                )
                CircuitBreaker._waiter.start()

        return resp

    @staticmethod
    def _wait_for_available() -> None:
        is_end = False
        while not is_end:
            time.sleep(CircuitBreaker.gateway_settings["timeout"])
            is_end = True
            for host_url in list(CircuitBreaker._service_state):
                if CircuitBreaker._service_state[host_url] == "unavailable":
                    Thread(
                        target=CircuitBreaker._check_service_health,
                        args=(host_url,),
                    ).start()
                    is_end = False

        CircuitBreaker._waiter = None

    @staticmethod
    def _check_service_health(host_url: str) -> None:
        url = f"http://{host_url}/api/v1/manage/health"
        try:
            resp = requests.get(url, timeout=5)
            if resp.status_code == status.HTTP_200_OK:
                CircuitBreaker._service_state[host_url] = "available"
        except requests.RequestException:
            logger.warning("Health check failed for %s", url)
