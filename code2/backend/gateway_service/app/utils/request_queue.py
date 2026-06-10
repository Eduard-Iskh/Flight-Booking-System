from datetime import datetime
import logging
from threading import Thread
from time import sleep

import requests

from utils.settings import get_settings


logger = logging.getLogger(__name__)


class Request:
    def __init__(
        self,
        url: str,
        http_method,  # noqa: ANN001
        headers: dict,
        data: dict,
        timeout: int,
    ) -> None:
        self.url = url
        self.http_method = http_method
        self.headers = headers
        self.data = data
        self.timeout = timeout


class RequestQueue:
    gateway_settings = get_settings()["services"]["gateway"]

    _req_queue: dict[str, Request] = {}
    _req_sender: Thread | None = None

    @staticmethod
    def add_http_request(
        url: str,
        http_method,  # noqa: ANN001
        headers: dict | None = None,
        data: dict | None = None,
        timeout: int = 5,
    ) -> None:
        RequestQueue._req_queue[
            url + http_method.__name__ + str(datetime.now())
        ] = Request(
            url=url,
            http_method=http_method,
            headers=headers or {},
            data=data or {},
            timeout=timeout,
        )
        if RequestQueue._req_sender is None:
            RequestQueue._req_sender = Thread(
                target=RequestQueue._req_sending,
            )
            RequestQueue._req_sender.start()

    @staticmethod
    def _req_sending() -> None:
        while RequestQueue._req_queue:
            for req_key in list(RequestQueue._req_queue):
                Thread(
                    target=RequestQueue._req_send,
                    args=(req_key,),
                ).start()
            sleep(RequestQueue.gateway_settings["timeout"])

        RequestQueue._req_sender = None

    @staticmethod
    def _req_send(key: str) -> None:
        req = RequestQueue._req_queue.get(key)
        if req is None:
            return

        try:
            resp = req.http_method(
                url=req.url,
                headers=req.headers,
                json=req.data,
                timeout=req.timeout,
            )
            if resp.status_code < 500:  # noqa: PLR2004
                del RequestQueue._req_queue[key]
        except requests.RequestException:
            logger.warning(
                "Failed queued request %s %s",
                req.http_method.__name__,
                req.url,
            )
