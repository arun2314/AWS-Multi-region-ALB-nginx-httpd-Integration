# AWS Multi-Region Website Hosting with Route 53 and Application Load Balancers

## Project Overview

I hosted two shopping websites under the same domain using four EC2 instances across Mumbai and Sydney. Each site has a separate subdomain, a regional Application Load Balancer (ALB) and two web servers.

The project demonstrates how DNS directs users to the correct regional endpoint and how each ALB distributes HTTP requests between its local servers.

## Websites Hosted

| Website | Region | Web server | URL |
| --- | --- | --- | --- |
| Men's shopping | Mumbai (`ap-south-1`) | Nginx on two EC2 instances | `http://mens.cloudharbor.in/mens/` |
| Women's shopping | Sydney (`ap-southeast-2`) | Apache HTTP Server on two EC2 instances | `http://womens.cloudharbor.in/womens/` |

## AWS Services and Technologies

| Technology | Purpose |
| --- | --- |
| Amazon Route 53 | Resolves each subdomain to its regional ALB |
| Application Load Balancer | Distributes HTTP requests across registered EC2 targets |
| Target groups and health checks | Group servers by website and check their responses |
| Amazon EC2 | Runs the four web servers |
| Nginx and Apache HTTP Server (httpd) | Serve the website files in Mumbai and Sydney respectively |

## Architecture

```mermaid
flowchart TD
    B["Browser"] -.->|DNS lookup| D["Route 53"]
    D -.->|Regional ALB address| B
    B -->|"mens.cloudharbor.in/mens/"| M
    B -->|"womens.cloudharbor.in/womens/"| S
    subgraph Mumbai["Mumbai · ap-south-1"]
        M["Application Load Balancer"] --> MT["Men's target group"]
        MT --> M1["EC2 1 · Nginx"]
        MT --> M2["EC2 2 · Nginx"]
    end
    subgraph Sydney["Sydney · ap-southeast-2"]
        S["Application Load Balancer"] --> ST["Women's target group"]
        ST --> S1["EC2 1 · Apache"]
        ST --> S2["EC2 2 · Apache"]
    end
```

The dashed arrows show DNS resolution. The solid arrows show the HTTP request paths.

For example, when a visitor opens `http://mens.cloudharbor.in/mens/`, Route 53 resolves only `mens.cloudharbor.in`. The browser then sends an HTTP request for `/mens/` to the Mumbai ALB. The ALB forwards the request to an Nginx server in Mumbai.

The subdomain determines the region. A visitor in Sydney who opens the men's site still reaches Mumbai.

## Deployment Configuration

### 1. Configure the web servers

- **Mumbai** — Run Nginx on both EC2 instances. Deploy the same men's website on both servers and make it available at `/mens/`.
- **Sydney** — Run Apache on both EC2 instances. Deploy the same women's website on both servers and make it available at `/womens/`.

Check the relevant service on each server.

```bash
# Mumbai
sudo systemctl status nginx --no-pager
curl -sS -o /dev/null -w '%{http_code}\n' http://localhost/mens/
```

```bash
# Sydney
sudo systemctl status httpd --no-pager
curl -sS -o /dev/null -w '%{http_code}\n' http://localhost/womens/
```

### 2. Configure regional load balancing

1. Create one target group in each region and register the two local EC2 instances.
2. Choose a health check path that returns HTTP 200 on both servers. Test `/mens/` in Mumbai and `/womens/` in Sydney before using them as health checks.
3. Create an internet-facing ALB in each region using subnets in at least two Availability Zones.
4. Configure the HTTP listener on port 80 to forward requests to the regional target group.
5. Confirm that both targets in each group show **Healthy**.

### 3. Configure Route 53

In the `cloudharbor.in` hosted zone, point each hostname to its corresponding regional ALB. An A alias record can be used for each mapping.

| DNS record name | Destination |
| --- | --- |
| `mens.cloudharbor.in` | Mumbai ALB |
| `womens.cloudharbor.in` | Sydney ALB |

Keep the URL paths out of the DNS record names. Each regional ALB serves one website, so a default forwarding rule is sufficient for this design.

## Accessing and Testing the Websites

Run these commands in Git Bash or Linux while the project is online.

```bash
nslookup mens.cloudharbor.in
nslookup womens.cloudharbor.in

curl -sS -L -o /dev/null -w 'Mumbai HTTP %{http_code}\n' http://mens.cloudharbor.in/mens/
curl -sS -L -o /dev/null -w 'Sydney HTTP %{http_code}\n' http://womens.cloudharbor.in/womens/
```

Expect a final HTTP 200 for each page. Open both URLs in a browser to confirm that the correct website appears. To verify distribution across both servers, compare the two web server access logs after sending several requests. A successful response by itself only confirms that one server answered.

## AWS Security Group Configuration

Recommended inbound rules for this HTTP setup are shown below.

| Destination | Protocol and port | Source |
| --- | --- | --- |
| Public ALB | HTTP, TCP 80 | Internet (`0.0.0.0/0` for public IPv4) |
| EC2 web servers | HTTP, TCP 80 | The ALB security group in the same region |
| EC2 administration, if SSH is used | SSH, TCP 22 | Administrator's IP through a permitted management route |

Allow the configured health check port from the ALB if it differs from the application port.

## Key Learnings

- Connecting two subdomains to separate regional ALBs.
- Serving websites with Nginx and Apache on EC2.
- Checking target health and troubleshooting DNS, listener and web server issues separately.

## Project Limitations

- Each website runs in a single region. The two regions host different sites, so one region cannot automatically take over the other site's traffic.
- The documented URLs use HTTP. Use only demo data over these connections.

## Future Improvements

- Enable HTTPS with AWS Certificate Manager certificates in both regions.
- Use an Auto Scaling group for each website.
- Monitor unhealthy targets and HTTP errors with Amazon CloudWatch.

## Project Screenshots

The [screenshot checklist](screenshots/README.md) covers the AWS configuration and browser results.

---

**Project Status:** Completed

**Deployment Regions:** Mumbai (`ap-south-1`) and Sydney (`ap-southeast-2`)

**Author:** Arun Kumar
