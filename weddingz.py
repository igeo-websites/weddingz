"""Dependency-free Python 3 client for Weddingz's public read-only catalog."""
import json
from urllib.error import HTTPError
from urllib.parse import urlencode, urlsplit
from urllib.request import Request, urlopen


class WeddingzError(Exception):
    def __init__(self, problem, status, retry_after=None):
        super().__init__(problem.get("detail") or problem.get("title") or f"Weddingz returned HTTP {status}.")
        self.status = status
        self.code = problem.get("code", "http_error")
        self.problem = problem
        self.retry_after = retry_after


class WeddingzClient:
    def __init__(self, base_url="https://www.weddingz.co.il", timeout=15):
        url = urlsplit(base_url)
        if url.scheme not in ("https", "http") or not url.netloc or url.username or url.password or url.query or url.fragment:
            raise ValueError("base_url must be an HTTP origin without credentials, query or fragment.")
        self.base_url = f"{url.scheme}://{url.netloc}"
        self.timeout = timeout

    def _request(self, path, parameters=None):
        query = urlencode(parameters or {})
        url = self.base_url + path + ("?" + query if query else "")
        request = Request(url, headers={"Accept": "application/json"})
        try:
            with urlopen(request, timeout=self.timeout) as response:
                return json.load(response)
        except HTTPError as error:
            try:
                problem = json.load(error)
            except (ValueError, UnicodeError):
                problem = {"code": "invalid_response", "detail": "Weddingz returned a non-JSON response."}
            raise WeddingzError(problem, error.code, error.headers.get("Retry-After")) from error

    def describe(self):
        return self._request("/api/v1")

    def search(self, query="", *, type="all", limit=10, offset=None, cursor=None):
        if cursor is not None and offset is not None:
            raise ValueError("Use cursor or offset, not both.")
        parameters = {"q": query, "type": type, "limit": limit}
        parameters.update({"cursor": cursor} if cursor is not None else {"offset": 0 if offset is None else offset})
        return self._request("/api/v1/search", parameters)

    def get_page(self, path):
        return self._request("/api/v1/page", {"path": path})

    def categories(self):
        return self._request("/api/v1/categories")
