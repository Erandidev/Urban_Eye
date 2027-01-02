# Urban Eye - System Monitoring, Uptime and Auto-Recovery



## 1. Purpose



This document describes the health monitoring, uptime tracking, and automatic recovery configuration for the Urban Eye backend API.



The target system availability is **99.5% uptime**.



## 2. Health Monitoring



Urban Eye provides two health-check endpoints.



### 2.1 Liveness Check



**Endpoint:** `GET /api/health/live`



Checks whether the backend server is running.



A successful response returns HTTP `200`:



```json

{

&#x20; "status": "alive",

&#x20; "uptime": 120.5,

&#x20; "timestamp": "2027-01-02T12:00:00.000Z"

}

```



### 2.2 Readiness Check



**Endpoint:** `GET /api/health`



Checks whether the backend server can communicate with the database.



\- HTTP `200`: Server and database are available.

\- HTTP `503`: Database connection is unavailable.



The response includes the server uptime and timestamp.



## 3. Automatic Recovery with PM2



Urban Eye uses PM2 to manage the backend process.



Configuration file: `server/ecosystem.config.js`



Recovery settings include:



| Setting | Configuration |

|---|---|

| Automatic restart | Enabled |

| Restart delay | 5 seconds |

| Maximum restarts | 10 |

| Minimum uptime | 10 seconds |

| Memory restart threshold | 300 MB |

| Execution mode | Fork |

| Instances | 1 |



PM2 restarts the backend when the managed process exits unexpectedly, subject to its restart limits.



## 4. PM2 Management Commands



Run these commands from the `server` directory.



| Command | Purpose |

|---|---|

| `npm run start:pm2` | Start backend using PM2 |

| `npm run stop:pm2` | Stop managed backend |

| `npm run restart:pm2` | Restart managed backend |

| `npm run status:pm2` | Check process status |

| `npx pm2 logs urban-eye-api` | View application logs |

| `npx pm2 monit` | Monitor CPU and memory usage |



## 5. Uptime Monitoring



The target availability is 99.5%.



An external uptime monitoring service should periodically check:



`GET /api/health/live`



The monitoring service should record:



\- Service availability

\- Response status

\- Response time

\- Downtime periods

\- Recovery after outages



Uptime percentage can be calculated as:



**Uptime (%) = (Total monitored time âˆ’ Downtime) / Total monitored time Ã— 100**



For a 30-day monitoring period, 99.5% availability allows approximately 3 hours and 36 minutes of downtime.



Actual uptime must be measured using monitoring records over time. PM2 configuration alone does not prove that the target has been achieved.



## 6. Recovery Procedure



If the backend becomes unavailable:



1\. Check the backend process using `npm run status:pm2`.

2\. Review application errors using `npx pm2 logs urban-eye-api`.

3\. Check the liveness endpoint.

4\. Check database connectivity using the readiness endpoint.

5\. If necessary, restart the managed process using `npm run restart:pm2`.

6\. Verify that the health endpoints return the expected responses.

7\. Record the incident, cause, downtime, and recovery action.

## 7. Limitations

- PM2 provides process-level recovery, not complete infrastructure recovery.
- Database failures require database-level investigation and cannot be automatically repaired by PM2.
- External uptime monitoring must be configured separately.
- The 99.5% uptime target cannot be confirmed until actual monitoring data is collected.
- PM2 process recovery does not guarantee recovery from server, network, or infrastructure failures.
