export interface StatusCodeInfo {
  code: number;
  message: string;
  description?: string;
}

export const STATUS_CODES: Record<number, StatusCodeInfo> = {
  // 2xx Success
  200: { code: 200, message: 'OK', description: 'Standard response for successful HTTP requests' },
  201: { code: 201, message: 'Created', description: 'The request has been fulfilled and resulted in a new resource being created' },
  202: { code: 202, message: 'Accepted', description: 'The request has been accepted for processing, but the processing has not been completed' },
  203: { code: 203, message: 'Non-Authoritative Information', description: 'The server is a transforming proxy that received a 200 OK from its origin' },
  204: { code: 204, message: 'No Content', description: 'The server successfully processed the request and is not returning any content' },
  218: { code: 218, message: 'This is fine (Apache Web Server)', description: 'Used as a catch-all error condition for allowing response bodies to flow through Apache' },

  // 3xx Redirection
  301: { code: 301, message: 'Moved Permanently', description: 'This and all future requests should be directed to the given URI' },
  302: { code: 302, message: 'Found', description: 'The resource was found but at a different URI' },
  307: { code: 307, message: 'Temporary Redirect', description: 'The request should be repeated with another URI; however, future requests should still use the original URI' },

  // 4xx Client Errors
  400: { code: 400, message: 'Bad Request', description: 'The server cannot or will not process the request due to an apparent client error' },
  401: { code: 401, message: 'Unauthorized', description: 'Authentication is required and has failed or has not yet been provided' },
  403: { code: 403, message: 'Forbidden', description: 'The request was valid, but the server is refusing action' },
  404: { code: 404, message: 'Not Found', description: 'The requested resource could not be found' },
  405: { code: 405, message: 'Method Not Allowed', description: 'A request method is not supported for the requested resource' },
  406: { code: 406, message: 'Not Acceptable', description: 'The requested resource is capable of generating only content not acceptable according to the Accept headers sent' },
  407: { code: 407, message: 'Proxy Authentication Required', description: 'The client must first authenticate itself with the proxy' },
  408: { code: 408, message: 'Request Timeout', description: 'The server timed out waiting for the request' },
  409: { code: 409, message: 'Conflict', description: 'The request could not be processed because of conflict in the request' },
  418: { code: 418, message: "I'm a teapot", description: 'The server refuses the attempt to brew coffee with a teapot' },
  429: { code: 429, message: 'Too Many Requests', description: 'The user has sent too many requests in a given amount of time' },
  
  // 4xx Nginx specific
  444: { code: 444, message: 'No Response (Nginx)', description: 'Used to indicate that the server has returned no information to the client and closed the connection' },
  
  // 4xx AWS specific
  460: { code: 460, message: 'Client Closed Connection (AWS)', description: 'Client closed the connection before the server could send a response' },
  463: { code: 463, message: 'Too Many IP Addresses (AWS)', description: 'The request contained too many IP addresses' },
  464: { code: 464, message: 'Incompatible Protocol (AWS)', description: 'The protocol version is not supported' },
  
  // 4xx Nginx specific  
  494: { code: 494, message: 'Request Header Too Large (Nginx)', description: 'Client sent too large request or too long header line' },
  495: { code: 495, message: 'SSL Certificate Error (Nginx)', description: 'An expansion of the 400 Bad Request response code, used when the client has provided an invalid client certificate' },
  496: { code: 496, message: 'SSL Certificate Required (Nginx)', description: 'An expansion of the 400 Bad Request response code, used when a client certificate is required but not provided' },
  497: { code: 497, message: 'HTTP Request Sent to HTTPS Port (Nginx)', description: 'An expansion of the 400 Bad Request response code, used when the client has made a HTTP request to a port listening for HTTPS requests' },
  499: { code: 499, message: 'Client Closed Request (Nginx)', description: 'Used when the client has closed the request before the server could send a response' },

  // 5xx Server Errors
  500: { code: 500, message: 'Internal Server Error', description: 'A generic error message when an unexpected condition was encountered' },
  501: { code: 501, message: 'Not Implemented', description: 'The server either does not recognize the request method, or it lacks the ability to fulfill the request' },
  502: { code: 502, message: 'Bad Gateway', description: 'The server was acting as a gateway or proxy and received an invalid response from the upstream server' },
  503: { code: 503, message: 'Service Unavailable', description: 'The server is currently unavailable (overloaded or down for maintenance)' },
  504: { code: 504, message: 'Gateway Timeout', description: 'The server was acting as a gateway or proxy and did not receive a timely response from the upstream server' },
  505: { code: 505, message: 'HTTP Version Not Supported', description: 'The server does not support the HTTP protocol version used in the request' },
  509: { code: 509, message: 'Bandwidth Limit Exceeded (Apache/cPanel)', description: 'The server has exceeded the bandwidth specified by the server administrator' },
  
  // 5xx Cloudflare specific
  520: { code: 520, message: 'Web Server Returned an Unknown Error (Cloudflare)', description: 'The origin server returned an empty, unknown, or unexpected response to Cloudflare' },
  521: { code: 521, message: 'Web Server Is Down (Cloudflare)', description: 'The origin server refused connections from Cloudflare' },
  522: { code: 522, message: 'Connection Timed Out (Cloudflare)', description: 'Cloudflare timed out contacting the origin server' },
  523: { code: 523, message: 'Origin Is Unreachable (Cloudflare)', description: 'Cloudflare could not reach the origin server' },
  524: { code: 524, message: 'A Timeout Occurred (Cloudflare)', description: 'Cloudflare was able to complete a TCP connection to the origin server, but did not receive a timely HTTP response' },
  525: { code: 525, message: 'SSL Handshake Failed (Cloudflare)', description: 'Cloudflare could not negotiate a SSL/TLS handshake with the origin server' },
  526: { code: 526, message: 'Invalid SSL Certificate (Cloudflare)', description: 'Cloudflare could not validate the SSL certificate on the origin web server' },
  527: { code: 527, message: 'Railgun Error (Cloudflare)', description: 'Error 527 indicates an interrupted connection between Cloudflare and the origin server\'s Railgun server' },
  530: { code: 530, message: 'Origin DNS Error (Cloudflare)', description: 'Error 530 indicates that the requested host name could not be resolved on the Cloudflare network to an origin server' },
  
  // 5xx Network specific
  561: { code: 561, message: 'Unauthorized (AWS)', description: 'An error around authentication returned by a server registered with a load balancer' }
};

export const SUPPORTED_CODES = Object.keys(STATUS_CODES).map(Number).sort((a, b) => a - b);
