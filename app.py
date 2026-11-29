from http.server import HTTPServer, BaseHTTPRequestHandler

class H(BaseHTTPRequestHandler):
    def do_GET(self):
        self.send_response(200)
        self.end_headers()
        self.wfile.write(b"Hello from SEG4105 Group 05")

HTTPServer(("0.0.0.0", 5000), H).serve_forever()
