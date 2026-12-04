(function () {
  "use strict";

  function group(tier, correct, rows) {
    return rows.map(([id, title, clue, concept, rightFeedback, wrongFeedback, hostCue]) =>
      Object.freeze({ id, tier, title, clue, correct, concept, rightFeedback, wrongFeedback, hostCue })
    );
  }

  globalThis.SurgeScenarios = Object.freeze([
    // =========================================================================
    // DEMO (3 cards: 1 Scale Up, 1 Defend, 1 Meltdown Preview)
    // =========================================================================
    ...group("demo", "scale", [
      [
        "D01",
        "EC2 CPU At 92%",
        "CloudWatch shows EC2 CPU hitting 92% at 8:00 AM as authenticated QCU students load enrollment schedules.",
        "EC2 Auto Scaling",
        "Right! Scale up. Adding EC2 instances shares the real enrollment load so the portal stays fast.",
        "Wrong! You should have scaled up. Blocking authenticated enrollment traffic locks real students out.",
        "Authenticated QCU students during enrollment morning. Scale EC2 capacity."
      ]
    ]),
    ...group("demo", "defend", [
      [
        "D02",
        "S3 Bucket Egress Jump",
        "An S3 bucket holding student ID scans shows 4,000 anonymous GET requests after its public ACL was enabled.",
        "S3 Block Public Access",
        "Right! Defend. Turning off public ACLs stops strangers from downloading private student ID scans.",
        "Wrong! You should have defended. Scaling delivery only lets anonymous strangers copy private IDs faster.",
        "Anonymous GETs on private student IDs after public ACL turned on."
      ],
      [
        "D03",
        "EC2 Fleet In Tokyo",
        "30 GPU EC2 instances launch in ap-northeast-1 at 3:00 AM using a developer access key committed to GitHub.",
        "Compromised IAM Key",
        "Right! Defend. Revoking the leaked IAM key and terminating rogue instances stops the cloud hijack.",
        "Wrong! You should have defended. Expanding limits lets the attacker run 30 hijacked GPU servers.",
        "Leaked GitHub IAM key spawning 30 GPU instances in an unused region."
      ]
    ]),

    // =========================================================================
    // TIER 1: COOL (32 cards: 16 Scale Up, 16 Defend)
    // College-level AWS Cloud Fundamentals & Cloud Security basics
    // =========================================================================
    ...group("tier1", "scale", [
      [
        "C01",
        "ALB Target Queueing",
        "One EC2 instance behind your Load Balancer hits 95% CPU while two healthy instances in another AZ sit at 12%.",
        "Elastic Load Balancing",
        "Right! Scale up. Balancing requests across all healthy targets clears the bottleneck right away.",
        "Wrong! You should have scaled up. Traffic is normal and two healthy instances are ready to help.",
        "Healthy targets in another AZ are underused while one instance is swamped."
      ],
      [
        "C02",
        "RDS Read Latency",
        "Grade release starts at noon. RDS read latency triples on SELECT queries while write traffic stays flat.",
        "RDS Read Replicas",
        "Right! Scale up. Adding an RDS Read Replica offloads grade lookups from the primary database.",
        "Wrong! You should have scaled up. Signed-in students are simply reading posted grades.",
        "Read-heavy grade lookups with flat writes call for an RDS Read Replica."
      ],
      [
        "C03",
        "SQS Depth Rising",
        "An SQS queue holding valid PDF thesis uploads grows to 4,000 messages five minutes before the midnight deadline.",
        "Queue-Based Scaling",
        "Right! Scale up. Launching extra worker instances clears the backlog of valid student submissions.",
        "Wrong! You should have scaled up. Dropping queued messages causes real students to miss the deadline.",
        "Valid PDF uploads piling up in SQS need more worker capacity."
      ],
      [
        "C04",
        "CloudFront Origin Load",
        "Thousands of guests open the same 12 MB CyberSecureU handbook PDF directly from S3, slowing the origin.",
        "CloudFront CDN",
        "Right! Scale up. Caching the public handbook at CloudFront edge locations takes pressure off S3.",
        "Wrong! You should have scaled up. The handbook is public and simply needs edge caching.",
        "Repeated requests for one public PDF should be cached via CloudFront."
      ],
      [
        "C05",
        "Lambda Throttling",
        "API Gateway logs 429 throttles on a Lambda function resizing verified event photos from the media team.",
        "Lambda Concurrency",
        "Right! Scale up. Raising Lambda concurrency lets all verified event photos process in parallel.",
        "Wrong! You should have scaled up. The media team's uploads are trusted and hit the concurrency cap.",
        "Trusted photo uploads hitting Lambda concurrency limits."
      ],
      [
        "C06",
        "AZ Power Event",
        "Availability Zone ap-southeast-1a goes offline. Traffic on ap-southeast-1b doubles as users reroute cleanly.",
        "Multi-AZ Failover",
        "Right! Scale up. Adding capacity in the surviving AZ keeps the app online during the outage.",
        "Wrong! You should have scaled up. Blocking failover traffic turns a single-AZ issue into total downtime.",
        "Planned Multi-AZ failover doubling load on the surviving zone."
      ],
      [
        "C07",
        "ElastiCache Misses",
        "Course catalog reads spike on RDS right after a planned ElastiCache cluster restart clears warm keys.",
        "Cache Warm-Up",
        "Right! Scale up. Temporary read capacity absorbs the brief database spike while Redis warms back up.",
        "Wrong! You should have scaled up. Normal browsing hits RDS harder right after a cache restart.",
        "Cold Redis cache after a planned restart temporarily raises RDS reads."
      ],
      [
        "C08",
        "DynamoDB Throttles",
        "Attendance check-ins spike at 8:30 AM and trigger DynamoDB ProvisionedThroughputExceeded errors.",
        "DynamoDB On-Demand",
        "Right! Scale up. Switching to on-demand or higher write capacity absorbs the morning check-in burst.",
        "Wrong! You should have scaled up. Real students checking in at 8:30 AM are hitting the write cap.",
        "Morning attendance burst exceeding DynamoDB provisioned write units."
      ],
      [
        "C09",
        "Memory OOM Kill",
        "A faculty ML job running on t3.medium hits out-of-memory errors halfway through an approved dataset.",
        "Vertical Scaling",
        "Right! Scale up. Moving the approved job to a memory-optimized EC2 type lets it finish cleanly.",
        "Wrong! You should have scaled up. The faculty workload is approved and simply needs more RAM.",
        "Approved ML job outgrowing t3.medium memory needs a larger instance."
      ],
      [
        "C10",
        "Livestream Bandwidth",
        "Viewer count jumps 6x on the AWS SBG keynote stream right after the organizer posts the watch link.",
        "Media Edge Scaling",
        "Right! Scale up. Expanding streaming edge capacity keeps the live keynote smooth for everyone.",
        "Wrong! You should have scaled up. Real attendees are joining the keynote stream.",
        "Keynote livestream audience jumping right after the link is shared."
      ],
      [
        "C11",
        "Cognito Sign-In Burst",
        "500 enrolled students click Start on a timed LMS quiz at 10:00 AM, spiking Cognito token requests.",
        "Auth Burst Capacity",
        "Right! Scale up. Handling the synchronized class login burst keeps everyone inside the timed quiz.",
        "Wrong! You should have scaled up. Blocking identical 10:00 AM logins kicks real students out of class.",
        "Synchronized 10:00 AM quiz start from 500 enrolled accounts."
      ],
      [
        "C12",
        "SES Queue Backlog",
        "Amazon SES queues 3,500 attendance certificate emails triggered by the official CyberSecureU admin portal.",
        "SES Send Rate",
        "Right! Scale up. Raising throughput clears legitimate attendance certificates without long delays.",
        "Wrong! You should have scaled up. Blocking the queue stops real attendees from getting certificates.",
        "Official admin portal sending 3,500 valid attendance certificates."
      ],
      [
        "C13",
        "EBS IOPS Ceiling",
        "A lab file server hits its EBS GP3 IOPS limit as 60 students unzip starter repositories at the start of lab.",
        "Storage Throughput",
        "Right! Scale up. Increasing EBS IOPS clears disk contention so the live lab proceeds on time.",
        "Wrong! You should have scaled up. Real lab students unpacking starter code need higher disk IOPS.",
        "60 lab students unzipping starter repos hitting the EBS IOPS cap."
      ],
      [
        "C14",
        "Batch Worker Queue",
        "AWS Batch queues 800 automated grading jobs right after the Data Structures lab deadline closes.",
        "Compute Autoscaling",
        "Right! Scale up. Adding spot or on-demand workers grades all student submissions much faster.",
        "Wrong! You should have scaled up. Those 800 jobs are valid student code submissions.",
        "Post-deadline autograder jobs piling up in AWS Batch."
      ],
      [
        "C15",
        "Typhoon Notice Rush",
        "Static S3 website requests jump 12x during a typhoon as families refresh the QCU class suspension page.",
        "Static Edge Scaling",
        "Right! Scale up. Serving the public notice via CloudFront keeps safety updates online under heavy load.",
        "Wrong! You should have scaled up. Families need the public suspension notice during a storm.",
        "High read volume on the public typhoon suspension announcement."
      ],
      [
        "C16",
        "CTF Scoreboard Reads",
        "Read requests jump 8x on the public CTF leaderboard during the final 10 minutes while writes stay low.",
        "Read Caching",
        "Right! Scale up. Caching leaderboard snapshots handles cheering spectators without slowing flag checks.",
        "Wrong! You should have scaled up. Spectators refreshing the public CTF scoreboard are real traffic.",
        "High read-only traffic on the public CTF scoreboard near the end."
      ]
    ]),
    ...group("tier1", "defend", [
      [
        "C17",
        "Security Group 0.0.0.0/0",
        "An RDS MySQL instance has inbound port 3306 open to 0.0.0.0/0 and logs 900 failed root connections.",
        "Security Groups",
        "Right! Defend. Restricting port 3306 to the app Security Group blocks internet database probes.",
        "Wrong! You should have defended. Bigger RDS hardware still leaves port 3306 exposed to the internet.",
        "Port 3306 open to 0.0.0.0/0 receiving failed internet root logins."
      ],
      [
        "C18",
        "Root Key In Repo",
        "AWS Health flags an active AWS root account access key pushed inside a public student capstone repository.",
        "IAM Root Protection",
        "Right! Defend. Deleting the root key and enabling MFA stops full takeover of the AWS account.",
        "Wrong! You should have defended. Scaling resources does nothing while a root key sits on GitHub.",
        "Root AWS access key exposed in a public GitHub repo."
      ],
      [
        "C19",
        "Over-Scoped IAM Role",
        "A Lambda function that only writes logs to S3 has AdministratorAccess attached and just modified IAM users.",
        "IAM Least Privilege",
        "Right! Defend. Scoping the role to S3 PutObject only stops compromised code from editing IAM.",
        "Wrong! You should have defended. More Lambda concurrency lets an over-privileged function do more harm.",
        "Log-writing Lambda has AdministratorAccess and modified IAM users."
      ],
      [
        "C20",
        "CloudTrail Disabled",
        "An alert fires because someone ran StopLogging on CloudTrail five minutes before bulk IAM role changes.",
        "Audit Logging",
        "Right! Defend. Re-enabling CloudTrail and locking its permissions stops attackers from hiding tracks.",
        "Wrong! You should have defended. Attackers disable CloudTrail right before making unauthorized changes.",
        "CloudTrail StopLogging followed immediately by IAM changes."
      ],
      [
        "C21",
        "Plain HTTP Login",
        "A student club portal posts usernames and passwords over HTTP port 80 with no TLS certificate on the ALB.",
        "TLS Encryption",
        "Right! Defend. Enforcing HTTPS on the Load Balancer stops anyone on campus Wi-Fi from sniffing logins.",
        "Wrong! You should have defended. Faster servers still send student passwords in plain readable text.",
        "Login form posting credentials over unencrypted HTTP port 80."
      ],
      [
        "C22",
        "Search Input Errors",
        "Web logs show repeated requests to /students?q=' UNION SELECT user,pass FROM admins-- causing 500 errors.",
        "SQL Injection",
        "Right! Defend. Using parameterized queries and AWS WAF blocks attackers from dumping the database.",
        "Wrong! You should have defended. Scaling the database only helps SQL injection run faster.",
        "UNION SELECT payload in query string is a classic SQL injection."
      ],
      [
        "C23",
        "SSH Brute Force",
        "An EC2 bastion host with port 22 open worldwide logs 2,400 failed SSH attempts for user ubuntu in one minute.",
        "SSH Hardening",
        "Right! Defend. Closing public port 22 and using AWS Systems Manager Session Manager stops SSH attacks.",
        "Wrong! You should have defended. Adding EC2 capacity leaves public SSH open to password guessing.",
        "2,400 failed SSH logins on public port 22 in one minute."
      ],
      [
        "C24",
        "Stored Script Tag",
        "Forum posts begin containing hidden <script> tags that redirect student browsers to an external cookie logger.",
        "Cross-Site Scripting",
        "Right! Defend. Escaping HTML output and blocking script payloads stops stolen student sessions.",
        "Wrong! You should have defended. Scaling the forum spreads the malicious script to more students.",
        "Injected <script> tags stealing cookies is Stored XSS."
      ],
      [
        "C25",
        "Leaked Password List",
        "400 student accounts fail login in two minutes using credentials leaked from an external gaming breach.",
        "Credential Stuffing",
        "Right! Defend. Enabling WAF rate limits and MFA blocks automated reuse of breached passwords.",
        "Wrong! You should have defended. Extra auth capacity lets attackers test breached passwords faster.",
        "Automated login attempts reusing passwords from an external breach."
      ],
      [
        "C26",
        "Unpatched Framework",
        "Vulnerability scans flag a critical remote code execution flaw on the public Apache server version in use.",
        "Patch Management",
        "Right! Defend. Patching the server image closes the remote code execution hole before exploitation.",
        "Wrong! You should have defended. Auto-scaling an unpatched image just deploys more vulnerable servers.",
        "Public web server running a version with an active RCE flaw."
      ],
      [
        "C27",
        "Public RDS Snapshot",
        "AWS Config alerts that a manual RDS snapshot containing student grades was shared as Public.",
        "Snapshot Security",
        "Right! Defend. Making the snapshot private and encrypted stops any AWS account from restoring grades.",
        "Wrong! You should have defended. Scaling RDS does not remove public access from the shared snapshot.",
        "Manual RDS snapshot with student grades set to Public."
      ],
      [
        "C28",
        "Stale Former Admin",
        "A graduated officer's IAM user still has console access and just logged in without MFA from an unknown ISP.",
        "Access Revocation",
        "Right! Defend. Deactivating former members' IAM users and requiring MFA locks out unauthorized access.",
        "Wrong! You should have defended. Scaling infrastructure leaves a former officer's active login open.",
        "Graduated officer IAM account active with no MFA from unknown ISP."
      ],
      [
        "C29",
        "S3 Backup Deletion",
        "A single compromised app key has s3:DeleteObject on both live files and the only backup bucket.",
        "S3 Object Lock",
        "Right! Defend. Enabling S3 Versioning and Object Lock stops one stolen key from wiping backups.",
        "Wrong! You should have defended. Extra storage capacity cannot recover data once backups are deleted.",
        "One key can delete both live data and the only backup bucket."
      ],
      [
        "C30",
        "Idle EC2 Crypto Load",
        "Zero web requests hit an EC2 instance at 2:00 AM, yet CPU stays pinned at 100% talking to a mining pool.",
        "Cryptojacking",
        "Right! Defend. Isolating the instance and rotating keys stops the hidden crypto miner.",
        "Wrong! You should have defended. Auto-scaling on 100% CPU would spawn more servers for the miner.",
        "100% CPU with zero web traffic and outbound mining pool connections."
      ],
      [
        "C31",
        "Fake Portal Domain",
        "Students receive an email urging password verification at qcu-aws-portal-secure.xyz before account lock.",
        "Phishing",
        "Right! Defend. Blocking the look-alike domain and alerting students prevents stolen campus logins.",
        "Wrong! You should have defended. Scaling the real portal does not stop credentials going to the fake site.",
        "External .xyz domain impersonating the campus portal to steal logins."
      ],
      [
        "C32",
        "Hidden Path Probing",
        "One external IP sends 1,500 rapid 404 requests hunting for /.env, /.git/config, and /wp-admin/backup.sql.",
        "Reconnaissance Scan",
        "Right! Defend. Blocking the scanner via WAF stops attackers from locating exposed secret files.",
        "Wrong! You should have defended. Extra web servers only let the scanner probe paths faster.",
        "Rapid 404 probes for /.env and /.git/config are an attack scan."
      ]
    ]),

    // =========================================================================
    // TIER 2: HOT (40 cards: 20 Scale Up, 20 Defend)
    // Two-signal AWS & cloud diagnostic dilemmas requiring 10-15s debate
    // =========================================================================
    ...group("tier2", "scale", [
      [
        "H01",
        "Single IP, 700 Users",
        "700 requests per minute hit from one IP. It matches the QCU NAT Gateway and each request carries a valid JWT.",
        "Shared NAT Gateway",
        "Right! Scale up. Campus Wi-Fi shares one NAT IP, and valid JWTs confirm real logged-in students.",
        "Wrong! You should have scaled up. Blocking the campus NAT IP kicks every student in the building offline.",
        "One IP looks suspicious, yet it is campus NAT with valid student JWTs."
      ],
      [
        "H02",
        "CloudFront Miss Storm",
        "Origin S3 load jumps 10x right after DevOps runs a planned CloudFront /* invalidation for a new release.",
        "Cache Invalidation",
        "Right! Scale up. Clearing the CDN cache forces fresh origin fetches until edge nodes refill.",
        "Wrong! You should have scaled up. The 10x origin jump is normal after a planned CloudFront invalidation.",
        "10x origin spike directly caused by a planned CloudFront cache clear."
      ],
      [
        "H03",
        "2:00 AM RDS Read Burst",
        "Heavy SELECT queries hit RDS at 2:00 AM using the registrar's read-only IAM role on its nightly cron schedule.",
        "Scheduled Analytics",
        "Right! Scale up. Routing the scheduled nightly report to a Read Replica keeps production responsive.",
        "Wrong! You should have scaled up. Blocking the scheduled read-only job breaks morning registrar reports.",
        "2:00 AM spike matches the scheduled cron and read-only IAM role."
      ],
      [
        "H04",
        "S3 Triggered Lambda",
        "Lambda invocations jump 15x at 11:50 PM. Each event comes from an S3 PutObject in the hackathon upload bucket.",
        "Event-Driven Scaling",
        "Right! Scale up. Raising Lambda concurrency processes every hackathon team's valid S3 upload.",
        "Wrong! You should have scaled up. Late-night S3 triggers are real teams submitting before midnight.",
        "15x Lambda surge driven by valid S3 uploads before a deadline."
      ],
      [
        "H05",
        "SQS Replay Surge",
        "2,500 older checkout orders flood the payment worker right after engineers replay the SQS Dead-Letter Queue.",
        "DLQ Replay",
        "Right! Scale up. Adding workers drains the replayed valid orders without timing out.",
        "Wrong! You should have scaled up. Replaying a fixed Dead-Letter Queue is normal recovery work.",
        "Engineers intentionally replayed valid stuck messages from the DLQ."
      ],
      [
        "H06",
        "Zero Images Requested",
        "8,000 requests skip all CSS and images and hit only /api/v2/schedule using the official QCU mobile User-Agent.",
        "Mobile API Traffic",
        "Right! Scale up. Native mobile apps fetch pure JSON APIs without webpage images.",
        "Wrong! You should have scaled up. Blocking image-free JSON calls breaks the official mobile app.",
        "No images looks bot-like, yet native mobile apps only call JSON APIs."
      ],
      [
        "H07",
        "Tokyo Traffic Jump",
        "CloudFront logs a 5x jump from Tokyo and Sydney. Overseas alumni clicked the live graduation broadcast email.",
        "Global Edge Delivery",
        "Right! Scale up. Edge scaling serves overseas alumni smoothly without overloading Manila servers.",
        "Wrong! You should have scaled up. Geo-blocking those regions locks real overseas alumni out.",
        "Foreign traffic matches the graduation email and normal stream playback."
      ],
      [
        "H08",
        "SYN-Like Reconnects",
        "4,000 WebSocket connections hit ALB in five seconds right after a 20-second campus Wi-Fi router blip recovers.",
        "Reconnect Storm",
        "Right! Scale up. Short-term ALB and EC2 capacity absorbs student phones reconnecting together.",
        "Wrong! You should have scaled up. Blocking reconnects keeps real students disconnected after Wi-Fi returns.",
        "5-second connection burst is normal phone reconnects after a Wi-Fi blip."
      ],
      [
        "H09",
        "Authorized Pentest",
        "Port scans and OWASP probes hit staging at 10:00 AM from the approved audit partner IP during their booked window.",
        "Authorized Assessment",
        "Right! Scale up. Keeping staging steady lets the booked security audit finish and report real flaws.",
        "Wrong! You should have scaled up. Blocking the booked audit partner hides real vulnerabilities.",
        "Audit probes match the approved partner IP and scheduled test window."
      ],
      [
        "H10",
        "401 Then 200 Wave",
        "Auth servers see a 2-minute burst of 401 errors immediately followed by valid /refresh calls after a planned JWT rotation.",
        "Key Rotation Refresh",
        "Right! Scale up. Rotating signing keys forces logged-in apps to refresh valid tokens together.",
        "Wrong! You should have scaled up. Blocking the refresh wave logs every real student out.",
        "401s followed by valid refreshes are expected right after JWT rotation."
      ],
      [
        "H11",
        "High EC2 Disk Writes",
        "Disk I/O hits 90% on an EC2 build server at 3:00 PM while 50 CS students run Docker builds during lab class.",
        "Lab Compute Scaling",
        "Right! Scale up. Adding build capacity keeps the 3:00 PM lab running without timeouts.",
        "Wrong! You should have scaled up. High disk writes match 50 students building Docker images in class.",
        "90% disk I/O during a 3:00 PM CS lab is legitimate Docker builds."
      ],
      [
        "H12",
        "Duplicate Payment Hits",
        "Checkout sees 3x POST retries on /pay. Every request shares a valid idempotency key from a slow bank gateway.",
        "Idempotent Retries",
        "Right! Scale up. Queuing valid idempotent retries lets real merch orders finish safely once the bank responds.",
        "Wrong! You should have scaled up. Valid idempotency keys show normal retries, not duplicate fraud.",
        "Valid idempotency keys during bank latency explain the POST retries."
      ],
      [
        "H13",
        "3:00 AM S3 Replication",
        "Terabytes of S3 egress fire at 3:00 AM via Cross-Region Replication to your own disaster-recovery bucket in Tokyo.",
        "Cross-Region Replication",
        "Right! Scale up. Allowing planned DR replication keeps your off-region backups current.",
        "Wrong! You should have scaled up. Stopping replication to your own Tokyo DR bucket breaks disaster recovery.",
        "3:00 AM S3 egress is planned CRR to your own Tokyo DR bucket."
      ],
      [
        "H14",
        "Automated Index Bot",
        "A headless client fetches 12,000 library catalog pages in four minutes using the school search service API key.",
        "Internal Search Indexing",
        "Right! Scale up. Giving the school's own indexer dedicated read capacity keeps student search fast.",
        "Wrong! You should have scaled up. Blocking your own API key breaks library catalog updates.",
        "Headless crawler carries the school's own verified search API key."
      ],
      [
        "H15",
        "Heavy Health Pings",
        "Route 53 health checkers send 1,800 requests per minute to /health from 15 global regions simultaneously.",
        "Route 53 Health Checks",
        "Right! Scale up. Lightweight /health caching handles AWS global health probes cleanly.",
        "Wrong! You should have scaled up. Blocking Route 53 health checkers triggers a false DNS failover.",
        "Global /health pings are AWS Route 53 checking endpoint uptime."
      ],
      [
        "H16",
        "Same 500 MB Download",
        "45 lab PCs download the exact same Kali VM image from S3 at 12:55 PM right before the 1:00 PM CTF.",
        "Pre-Event Caching",
        "Right! Scale up. Serving the signed VM via CloudFront gets all 45 CTF machines ready on time.",
        "Wrong! You should have scaled up. Blocking the wave delays the 1:00 PM Capture the Flag contest.",
        "45 identical downloads at 12:55 PM match CTF lab setup."
      ],
      [
        "H17",
        "Viral Club Reel",
        "Unauthenticated traffic jumps 9x at 11:00 PM on the public QCU showcase page, referred directly from Instagram.",
        "Viral Public Traffic",
        "Right! Scale up. Scaling static/edge delivery keeps the public showcase online for new visitors.",
        "Wrong! You should have scaled up. Unauthenticated readers from Instagram are real public traffic.",
        "Late-night public spike referred from a viral Instagram reel."
      ],
      [
        "H18",
        "Push Alert Login Wave",
        "API Gateway traffic spikes 7x at 4:02 PM, two minutes after Firebase sends an official campus schedule alert.",
        "Notification Burst",
        "Right! Scale up. Auto-scaling absorbs students opening the app right after the push alert.",
        "Wrong! You should have scaled up. Blocking the 4:02 PM spike punishes students reading the alert.",
        "7x spike two minutes after an official push notification."
      ],
      [
        "H19",
        "Signed Partner Sync",
        "A partner school's server sends 1,500 verified mTLS API calls to sync joint CCS Summit registrations.",
        "Mutual TLS Integration",
        "Right! Scale up. Expanding API capacity completes the verified partner registration sync.",
        "Wrong! You should have scaled up. Valid mTLS certificates confirm this is the partner university.",
        "Verified mTLS certificate confirms legitimate partner school sync."
      ],
      [
        "H20",
        "SSM Load Test Tag",
        "EC2 traffic climbs 6x during lunch. Every request carries the header X-Audit-LoadTest signed by your DevOps lead.",
        "Planned Load Testing",
        "Right! Scale up. Letting Auto Scaling react verifies your setup before real enrollment week.",
        "Wrong! You should have scaled up. Blocking DevOps's signed test stops you from verifying scaling.",
        "Signed DevOps load test header confirms a planned scaling test."
      ]
    ]),
    ...group("tier2", "defend", [
      [
        "H21",
        "Metadata IP In Logs",
        "Web app logs show a URL preview feature fetching http://169.254.169.254/latest/meta-data/iam/security-credentials.",
        "SSRF / IMDSv2",
        "Right! Defend. Blocking internal metadata URLs and enforcing IMDSv2 stops EC2 IAM credential theft.",
        "Wrong! You should have defended. 169.254.169.254 is the AWS metadata endpoint targeted by SSRF.",
        "Requests to 169.254.169.254 are SSRF trying to steal EC2 IAM keys."
      ],
      [
        "H22",
        "Random Query Strings",
        "CloudFront cache hit ratio drops to 2% as bots hit /home?x=819273 with random numbers to slam your EC2 origin.",
        "Cache-Busting DDoS",
        "Right! Defend. Ignoring unknown query strings in CloudFront and rate limiting stops the origin flood.",
        "Wrong! You should have defended. Scaling EC2 pays for a cache-busting bot attack.",
        "Random query strings force cache misses to overwhelm the EC2 origin."
      ],
      [
        "H23",
        "Direct Origin IP Hits",
        "AWS WAF is active on CloudFront, yet 5,000 malicious requests per minute are hitting your EC2 public IP directly.",
        "WAF Origin Bypass",
        "Right! Defend. Locking the EC2 Security Group to CloudFront prefix lists stops attackers bypassing WAF.",
        "Wrong! You should have defended. Scaling EC2 leaves attackers walking straight around AWS WAF.",
        "Attackers hitting the raw EC2 IP to bypass CloudFront and AWS WAF."
      ],
      [
        "H24",
        "IAM CreateAccessKey",
        "A read-only reporting IAM role unexpectedly calls iam:CreateAccessKey for an inactive admin user at 1:00 AM.",
        "IAM Persistence",
        "Right! Defend. Revoking the new key and locking down the role stops an attacker planting backdoor access.",
        "Wrong! You should have defended. A read-only reporting role has zero reason to create admin keys.",
        "Reporting role creating an access key for an inactive admin."
      ],
      [
        "H25",
        "Enrollment Spray",
        "At 8:00 AM on enrollment day, one script tries 'QCU2026!' once across 5,000 student accounts from 40 IPs.",
        "Password Spraying",
        "Right! Defend. Blocking distributed password spraying stops weak student accounts from being hijacked.",
        "Wrong! You should have defended. Hiding during enrollment morning does not make password spraying real.",
        "One common password tried across 5,000 accounts during enrollment."
      ],
      [
        "H26",
        "Slow Search Flood",
        "CPU hits 96% with only 12 clients sending complex wildcard searches every second and never clicking any result.",
        "Layer 7 DDoS",
        "Right! Defend. Rate limiting expensive search queries stops 12 clients from starving the whole campus.",
        "Wrong! You should have defended. Adding servers lets 12 abusive clients burn even more compute.",
        "12 clients running nonstop wildcard searches with zero result clicks."
      ],
      [
        "H27",
        "S3 Principal Star",
        "A staging S3 bucket policy adds Principal: '*' on prefix /exports/*, which contains unmasked student emails.",
        "S3 Policy Leak",
        "Right! Defend. Removing Principal '*' keeps unmasked student emails private inside AWS.",
        "Wrong! You should have defended. Faster S3 delivery only exposes unmasked student emails faster.",
        "Wildcard Principal '*' exposes student emails under /exports/*."
      ],
      [
        "H28",
        "Impossible Travel",
        "An AWS IAM admin signs in from Quezon City and then from Frankfurt 90 seconds later, then edits Billing alerts.",
        "Account Takeover",
        "Right! Defend. Revoking the session and rotating MFA stops a hijacker hiding cloud abuse.",
        "Wrong! You should have defended. 90-second travel to Frankfurt plus billing edits mean takeover.",
        "Quezon City to Frankfurt in 90 seconds followed by billing edits."
      ],
      [
        "H29",
        "Tampered Update Hash",
        "Lab PCs pull their scheduled 9:00 AM installer, yet its SHA-256 hash does not match the IT team's release manifest.",
        "Supply Chain Integrity",
        "Right! Defend. Halting distribution stops a tampered installer from infecting every lab machine.",
        "Wrong! You should have defended. Scaling downloads spreads a poisoned file across the whole lab.",
        "Scheduled update window, yet the SHA-256 checksum fails verification."
      ],
      [
        "H30",
        "Cart Inventory Bots",
        "Free seminar seats vanish in 8 seconds as headless scripts hold reservations and never submit registration.",
        "Bot Mitigation",
        "Right! Defend. Adding AWS WAF Bot Control and CAPTCHA frees seats for real students.",
        "Wrong! You should have defended. Scaling registration lets bots lock up every seat even faster.",
        "Headless scripts hoarding seminar seats without completing sign-up."
      ],
      [
        "H31",
        "S3 Cross-Account Copy",
        "A nightly backup Lambda runs on time, yet its code was edited to copy archives to an unknown AWS Account ID.",
        "Data Exfiltration",
        "Right! Defend. Stopping the function and reverting code keeps campus backups inside your AWS account.",
        "Wrong! You should have defended. More Lambda power only copies stolen backups to the stranger faster.",
        "Backup Lambda modified to copy data to an unknown AWS Account ID."
      ],
      [
        "H32",
        "Public Debug Endpoint",
        "After a hotfix deploy, /actuator/env is reachable publicly and prints RDS passwords and JWT signing secrets.",
        "Debug Exposure",
        "Right! Defend. Blocking /actuator/env and rotating the exposed secrets closes the leak immediately.",
        "Wrong! You should have defended. Scaling the app exposes live database passwords on more instances.",
        "Public /actuator/env leaking live RDS passwords and JWT secrets."
      ],
      [
        "H33",
        "Fake AWS Support Mail",
        "An email from aws-billing-qcu.com asks officers to disable MFA for 10 minutes to fix a 'suspended credit'.",
        "Social Engineering",
        "Right! Defend. Ignoring the fake domain and keeping MFA active blocks the takeover attempt.",
        "Wrong! You should have defended. Real AWS support never asks you to disable MFA over email.",
        "Fake domain trying to trick officers into disabling AWS MFA."
      ],
      [
        "H34",
        "Invoice Role Spawns GPU",
        "A service account scoped for billing reports launches 18 p3.2xlarge GPU instances overnight.",
        "Cloud Resource Abuse",
        "Right! Defend. Terminating the GPU fleet and revoking the role prevents a massive hijacked bill.",
        "Wrong! You should have defended. A billing-report role has no reason to launch 18 GPU instances.",
        "Billing service account spawning 18 expensive GPU instances."
      ],
      [
        "H35",
        "Expired Subdomain App",
        "A forgotten club CNAME labs.qcu-club.org still points to an unclaimed GitHub Pages site now hosting a login form.",
        "Subdomain Takeover",
        "Right! Defend. Deleting the dangling DNS record shuts down the fake login page on your domain.",
        "Wrong! You should have defended. Scaling campus servers cannot fix a hijacked external CNAME.",
        "Dangling CNAME pointing to an unclaimed host now serving a fake login."
      ],
      [
        "H36",
        "Mass Spam Sign-Ups",
        "300 new accounts pass registration in 40 seconds and immediately DM every student a malicious APK link.",
        "Automated Abuse",
        "Right! Defend. Enabling WAF rate limits and email verification stops mass scam distribution.",
        "Wrong! You should have defended. Scaling registration lets spammers message more students faster.",
        "300 rapid new accounts immediately DMing malicious APK links."
      ],
      [
        "H37",
        "Privilege Self-Grant",
        "A student grading Lambda runs normally, then calls iam:AttachRolePolicy to grant itself S3FullAccess.",
        "Privilege Escalation",
        "Right! Defend. Blocking IAM write calls from app roles stops lateral movement across AWS.",
        "Wrong! You should have defended. A grading function should never modify its own IAM permissions.",
        "App Lambda trying to attach S3FullAccess to its own IAM role."
      ],
      [
        "H38",
        "Unrelated Dept Access",
        "A valid registrar account suddenly runs bulk GetObject downloads on finance payroll buckets at 11:30 PM.",
        "Anomalous Access",
        "Right! Defend. Suspending the session and checking CloudTrail protects finance data from a stolen login.",
        "Wrong! You should have defended. Extra S3 throughput speeds up an unauthorized payroll download.",
        "Registrar login downloading finance payroll buckets late at night."
      ],
      [
        "H39",
        "Public Edit Drift",
        "A shared folder of CyberSecureU speaker slides switches from read-only to public edit 15 minutes before Talk #1.",
        "Permission Drift",
        "Right! Defend. Restoring read-only permissions stops anyone from planting tampered slides or links.",
        "Wrong! You should have defended. Scaling delivery still lets strangers overwrite the speaker slides.",
        "Read-only speaker slide folder unexpectedly switched to public edit."
      ],
      [
        "H40",
        "Evil Twin Lab Wi-Fi",
        "A rogue hotspot named QCU-CyberSecureU-5G appears in the hallway and prompts students for their portal login.",
        "Evil Twin Wi-Fi",
        "Right! Defend. Shutting down the rogue access point and warning students prevents stolen credentials.",
        "Wrong! You should have defended. Scaling the campus portal cannot protect logins typed on fake Wi-Fi.",
        "Rogue hallway hotspot mimicking the event Wi-Fi to steal logins."
      ]
    ]),

    // =========================================================================
    // TIER 3: CRITICAL / HACKER WAVE & ZERO-DAY OVERTIME (49 cards: 25 Scale, 24 Defend)
    // Hardest college & CTF-level AWS architecture, web security, crypto & forensics
    // =========================================================================
    ...group("tier3", "scale", [
      [
        "X01",
        "HMAC Webhook Burst",
        "3,000 POST calls hit /webhook/pay in 45 seconds. Every request passes HMAC-SHA256 verification from the payment provider.",
        "Signed Webhook Scaling",
        "Right! Scale up. Valid HMAC-SHA256 signatures prove the payment provider is sending real receipts.",
        "Wrong! You should have scaled up. Dropping verified bank webhooks leaves paid tickets unconfirmed.",
        "3,000 rapid POSTs all pass HMAC-SHA256 signature verification."
      ],
      [
        "X02",
        "Weighted Blue/Green Cut",
        "Traffic on the new v2 Target Group jumps from 10% to 100% in one minute matching the scheduled Route 53 cutover.",
        "Blue/Green Deployment",
        "Right! Scale up. Pre-warming the v2 Auto Scaling group handles the full production cutover cleanly.",
        "Wrong! You should have scaled up. The 10x shift is your own scheduled Route 53 deployment.",
        "10% to 100% jump matches the planned Route 53 weighted cutover."
      ],
      [
        "X03",
        "GraphQL Batch Wave",
        "Single POST calls to /graphql double in payload size right after the new student app ships batched queries.",
        "API Payload Scaling",
        "Right! Scale up. Batched GraphQL calls reduce round trips for the new mobile app and need API headroom.",
        "Wrong! You should have scaled up. Blocking larger GraphQL bodies breaks today's official app release.",
        "Larger /graphql POSTs come from today's batched mobile app release."
      ],
      [
        "X04",
        "2FA Lab Login Spike",
        "650 logins arrive from one lab NAT IP in 90 seconds. Every login completes TOTP MFA from enrolled student accounts.",
        "Verified Lab Burst",
        "Right! Scale up. Passing TOTP MFA proves 650 real students are signing in from the shared lab IP.",
        "Wrong! You should have scaled up. Blocking the lab IP locks out verified students passing MFA.",
        "650 logins from one IP, yet every single one passes TOTP MFA."
      ],
      [
        "X05",
        "Pre-Signed Cert Rush",
        "S3 logs 4,000 temporary pre-signed URL downloads in five minutes right after CyberSecureU posts the certificate link.",
        "Pre-Signed URL Scaling",
        "Right! Scale up. Pre-signed URLs expire safely and are serving real attendees their certificates.",
        "Wrong! You should have scaled up. Blocking pre-signed downloads stops guests from getting certificates.",
        "Valid expiring pre-signed URLs serving post-event certificates."
      ],
      [
        "X06",
        "2:00 AM Global Proctors",
        "Auth traffic jumps 6x from 16 countries at 2:00 AM with valid SSO assertions for an international cloud exam.",
        "Multi-Region Auth",
        "Right! Scale up. Valid SSO assertions confirm international examinees taking a proctored test.",
        "Wrong! You should have scaled up. Blocking foreign regions kicks verified examinees out of their test.",
        "2:00 AM global logins all carry valid SSO assertions for an exam."
      ],
      [
        "X07",
        "Signed Registrar Bulk",
        "One client reads 12,000 student rows in 20 seconds using the registrar's mutual-TLS client certificate.",
        "Trusted Bulk Sync",
        "Right! Scale up. Dedicated read capacity lets the mTLS-verified registrar sync finish cleanly.",
        "Wrong! You should have scaled up. Valid mTLS proves this bulk read is the official registrar job.",
        "Fast 12,000-row read authenticated with the registrar's mTLS cert."
      ],
      [
        "X08",
        "Kinesis Stream Burst",
        "Kinesis shards hit 90% write limit as 800 CTF containers stream live scoreboard telemetry during finals.",
        "Stream Shard Scaling",
        "Right! Scale up. Splitting Kinesis shards keeps live CTF telemetry flowing without dropped events.",
        "Wrong! You should have scaled up. High shard writes are real CTF containers reporting scores.",
        "90% Kinesis write load from active CTF containers during finals."
      ],
      [
        "X09",
        "DR Drill Replication",
        "RDS cross-region snapshots and S3 sync spike bandwidth at 3:00 AM under the IAM role AWS-DR-Drill-Approved.",
        "Disaster Recovery Drill",
        "Right! Scale up. Supporting the approved DR drill ensures backups work when a real outage hits.",
        "Wrong! You should have scaled up. The approved DR role and schedule confirm a planned drill.",
        "3:00 AM cross-region copy matches the approved DR drill role."
      ],
      [
        "X10",
        "Cold Start Latency",
        "P99 API latency spikes 4x at 8:00 AM as hundreds of idle Lambda functions initialize new containers together.",
        "Provisioned Concurrency",
        "Right! Scale up. Enabling Lambda Provisioned Concurrency removes morning cold-start delays.",
        "Wrong! You should have scaled up. Simultaneous morning cold starts are normal serverless behavior.",
        "8:00 AM P99 latency jump is classic Lambda cold starts."
      ],
      [
        "X11",
        "TLS Handshake Surge",
        "ALB CPU climbs 3x right after a CDN failover routes 10,000 valid mobile clients to establish fresh TLS sessions.",
        "TLS Termination Scaling",
        "Right! Scale up. Extra load balancer capacity absorbs fresh TLS handshakes during failover.",
        "Wrong! You should have scaled up. Fresh TLS handshakes are expected when clients fail over.",
        "Fresh TLS handshakes from valid mobile clients after CDN failover."
      ],
      [
        "X12",
        "EFS Burst Exhausted",
        "Shared lab notebooks slow to a crawl because EFS BurstCreditBalance hit zero during the afternoon AI workshop.",
        "Provisioned Throughput",
        "Right! Scale up. Switching EFS to Elastic or Provisioned Throughput restores fast workshop storage.",
        "Wrong! You should have scaled up. Running out of EFS burst credits is a capacity limit, not an attack.",
        "EFS BurstCreditBalance hitting zero during an active workshop."
      ],
      [
        "X13",
        "OpenSearch Index Wave",
        "OpenSearch CPU hits 88% as the university library re-indexes 90,000 theses during its scheduled Sunday window.",
        "Search Cluster Scaling",
        "Right! Scale up. Adding data nodes finishes the scheduled thesis re-index without slowing searches.",
        "Wrong! You should have scaled up. Scheduled library re-indexing is legitimate high-CPU work.",
        "88% OpenSearch CPU matches the scheduled thesis re-indexing window."
      ],
      [
        "X14",
        "Singapore Hackathon SSO",
        "250 logins arrive from Singapore with valid QCU SAML tokens during the ASEAN student cloud hackathon.",
        "SAML Roaming Load",
        "Right! Scale up. Valid SAML assertions confirm QCU delegates accessing labs from Singapore.",
        "Wrong! You should have scaled up. Blocking Singapore locks QCU delegates out of the hackathon.",
        "Foreign logins all carry valid QCU SAML assertions during an event."
      ],
      [
        "X15",
        "Live Keynote Poll",
        "1,400 valid API calls hit /vote in two seconds right after the speaker flashes the live feedback QR code.",
        "Flash Crowd Scaling",
        "Right! Scale up. Burst capacity captures every real audience vote during the 2-second rush.",
        "Wrong! You should have scaled up. Synchronized votes match the speaker flashing the QR code.",
        "2-second spike matches the speaker's live feedback QR prompt."
      ],
      [
        "X16",
        "Container Registry Pull",
        "ECR pull traffic spikes 10x as Kubernetes spins up 40 new pods to handle afternoon CTF challenge containers.",
        "Registry Throughput",
        "Right! Scale up. Caching container layers keeps CTF challenge environments booting fast.",
        "Wrong! You should have scaled up. High ECR pulls are your own cluster scaling CTF pods.",
        "10x ECR pulls caused by Kubernetes launching 40 CTF pods."
      ],
      [
        "X17",
        "Short-Lived JWT Churn",
        "Token refresh calls triple after security shortens exam JWT lifetime from 60 minutes down to 5 minutes.",
        "Auth Refresh Scaling",
        "Right! Scale up. Tighter 5-minute token lifetimes naturally create more valid refresh requests.",
        "Wrong! You should have scaled up. Blocking valid refreshes kicks students out of their exam.",
        "Shorter 5-minute exam tokens intentionally increase valid refresh calls."
      ],
      [
        "X18",
        "Audio Transcribe Jobs",
        "Amazon Transcribe queues 600 lecture recordings after faculty enable auto-captions for accessibility week.",
        "Async Media Scaling",
        "Right! Scale up. Expanding async job limits delivers captions for all 600 lectures on time.",
        "Wrong! You should have scaled up. Those 600 jobs are faculty enabling lecture captions.",
        "Bulk Transcribe queue from faculty turning on lecture captions."
      ],
      [
        "X19",
        "CloudWatch Log Spike",
        "Log ingestion jumps 5x right after developers enable DEBUG logging on staging to trace a checkout bug.",
        "Observability Scaling",
        "Right! Scale up. Adjusting log capacity supports active debugging until DEBUG mode is turned off.",
        "Wrong! You should have scaled up. The 5x log jump matches developers enabling DEBUG on staging.",
        "5x log growth directly explained by devs turning on staging DEBUG."
      ],
      [
        "X20",
        "Senior Portfolio Export",
        "S3 outbound traffic triples all week as graduating seniors download signed zip archives of their 4-year work.",
        "Archive Egress Scaling",
        "Right! Scale up. Serving signed archive downloads lets seniors keep their own projects.",
        "Wrong! You should have scaled up. Graduating seniors downloading signed zips is normal.",
        "Signed zip downloads by graduating seniors before account closure."
      ],
      [
        "X21",
        "Chaos GameDay Fault",
        "Latency doubles in us-east-1 as AWS Fault Injection Service runs a scheduled GameDay resilience test.",
        "Resilience Scaling",
        "Right! Scale up. Letting Auto Scaling absorb the scheduled GameDay verifies failover readiness.",
        "Wrong! You should have scaled up. Scheduled AWS FIS GameDay tests are authorized resilience drills.",
        "Scheduled AWS FIS GameDay drill testing auto-scaling resilience."
      ],
      [
        "X22",
        "Custom Mobile Header",
        "4,000 requests carry a brand-new header X-QCU-Client: 4.0 matching today's signed Play Store app update.",
        "Client Rollout",
        "Right! Scale up. Supporting the new app version's traffic keeps student logins working smoothly.",
        "Wrong! You should have scaled up. Blocking the new header breaks today's Play Store release.",
        "New custom header matches today's official Play Store release."
      ],
      [
        "X23",
        "Partner College API",
        "Requests jump 4x from a whitelisted partner university IP with valid OAuth2 tokens as joint summit opens.",
        "OAuth2 Partner Load",
        "Right! Scale up. Extra API capacity handles joint summit registrations cleanly.",
        "Wrong! You should have scaled up. Whitelisted IP plus valid OAuth2 tokens confirm the partner.",
        "Whitelisted partner IP with valid OAuth2 tokens at summit launch."
      ],
      [
        "X24",
        "PDF Certificate Export",
        "ECS Fargate CPU hits 94% at 4:00 PM as 300 CTF participants generate signed PDF completion certificates.",
        "Fargate Auto Scaling",
        "Right! Scale up. Adding Fargate tasks delivers signed certificates without timing out.",
        "Wrong! You should have scaled up. 4:00 PM CPU surge matches CTF closing certificate exports.",
        "94% Fargate CPU at 4:00 PM is CTF participants exporting certificates."
      ],
      [
        "X25",
        "Replay Link Evening",
        "CloudFront egress surges at 8:00 PM as attendees click the official CyberSecureU session replay email.",
        "VOD Edge Scaling",
        "Right! Scale up. Edge video delivery handles attendees rewatching talks cleanly.",
        "Wrong! You should have scaled up. Evening video traffic matches the official replay email.",
        "8:00 PM video spike follows the official session replay email."
      ]
    ]),
    ...group("tier3", "defend", [
      [
        "X26",
        "JWT Alg None Bypass",
        "Auth logs show admin endpoints returning 200 OK for tokens decoded with header alg: 'none' and an empty signature.",
        "JWT Signature Bypass",
        "Right! Defend. Rejecting unsigned alg: 'none' tokens immediately closes the authentication bypass.",
        "Wrong! You should have defended. Accepting unsigned JWTs lets anyone forge an admin token.",
        "Admin 200 OK responses using unsigned JWT alg: 'none' tokens."
      ],
      [
        "X27",
        "Time-Based SQL Delay",
        "Request rate is tiny (8 req/sec), yet RDS CPU hits 99% from queries containing SLEEP(5) and BENCHMARK().",
        "Blind SQL Injection",
        "Right! Defend. Blocking SQL injection and parameterizing queries stops attackers extracting data by timing.",
        "Wrong! You should have defended. 8 req/sec with SLEEP(5) is time-based blind SQL injection.",
        "Low RPS with 99% RDS CPU from SLEEP(5) payloads is blind SQLi."
      ],
      [
        "X28",
        "DNS Secret Tunneling",
        "A CI/CD build container sends hundreds of encoded DNS lookups like 616b69613132.evil-dns.net every minute.",
        "DNS Exfiltration",
        "Right! Defend. Blocking rogue egress DNS stops compromised CI code from leaking hex-encoded secrets.",
        "Wrong! You should have defended. Hex-encoded subdomains sent to an outside domain are data theft.",
        "CI runner leaking hex-encoded secrets inside outbound DNS queries."
      ],
      [
        "X29",
        "KMS Key Deletion",
        "CloudTrail logs ScheduleKeyDeletion on your primary KMS key right after S3 files are re-encrypted with an unknown key.",
        "Cloud Ransomware",
        "Right! Defend. Canceling KMS key deletion and isolating the IAM user stops cloud ransomware.",
        "Wrong! You should have defended. Re-encrypting S3 with an external key plus deleting KMS is ransomware.",
        "External-key S3 re-encryption paired with KMS ScheduleKeyDeletion."
      ],
      [
        "X30",
        "IMDSv1 Token Theft",
        "CloudTrail shows an EC2 instance's temporary IAM role credentials being used from an external non-AWS IP address.",
        "Stolen EC2 Role Creds",
        "Right! Defend. Revoking the role session and enforcing IMDSv2 stops off-box credential abuse.",
        "Wrong! You should have defended. EC2 instance role keys should never be used from outside AWS.",
        "EC2 temporary role credentials suddenly used from an external IP."
      ],
      [
        "X31",
        "Low-And-Slow Stuffing",
        "Traffic stays calm at 15 logins/min, yet 8,000 unique student emails each get one attempt with leaked passwords.",
        "Distributed Stuffing",
        "Right! Defend. Detecting breached passwords and enforcing MFA stops quiet account takeovers.",
        "Wrong! You should have defended. Low volume does not make 8,000 breached-password tests safe.",
        "Calm 15/min rate hiding 8,000 accounts tested with leaked passwords."
      ],
      [
        "X32",
        "Poisoned NPM Update",
        "An auto-updated frontend dependency starts posting process.env AWS keys to an unknown Pastebin webhook during build.",
        "Supply Chain Attack",
        "Right! Defend. Pinning clean package versions and rotating AWS keys cuts off the supply chain leak.",
        "Wrong! You should have defended. Scaling builds spreads the poisoned package and leaks more keys.",
        "Updated npm package exfiltrating process.env AWS keys at build time."
      ],
      [
        "X33",
        "Shadow Admin Created",
        "CloudTrail logs iam:CreateUser for svc_backup_99 with AdministratorAccess at 3:15 AM and zero change ticket.",
        "Backdoor IAM User",
        "Right! Defend. Deleting the rogue IAM user and auditing who created it closes the backdoor.",
        "Wrong! You should have defended. Unapproved 3:15 AM admin user creation is a classic backdoor.",
        "Unapproved AdministratorAccess IAM user created at 3:15 AM."
      ],
      [
        "X34",
        "Session Replay After Logout",
        "A student clicked Sign Out ten minutes ago, yet their copied session cookie keeps calling /api/profile successfully.",
        "Session Hijacking",
        "Right! Defend. Revoking server-side sessions on logout blocks stolen cookies from staying valid.",
        "Wrong! You should have defended. Scaling the API lets a stolen cookie keep reading private data.",
        "Copied session cookie still accepted after the real user signed out."
      ],
      [
        "X35",
        "CORS Wildcard + Creds",
        "API responses return Access-Control-Allow-Origin reflecting any site with Allow-Credentials: true on /api/grades.",
        "CORS Misconfiguration",
        "Right! Defend. Restricting CORS to trusted QCU origins stops malicious sites from reading student grades.",
        "Wrong! You should have defended. Scaling the API leaves any outside website able to steal grades.",
        "Reflected CORS origin with Allow-Credentials exposes private API data."
      ],
      [
        "X36",
        "IDOR Sequential Scrape",
        "One logged-in student account rapidly fetches /api/transcript/1001 through /api/transcript/4500 with 200 OK.",
        "Broken Object Auth",
        "Right! Defend. Enforcing ownership checks on every transcript ID stops students reading others' records.",
        "Wrong! You should have defended. Scaling the endpoint lets one account download every transcript.",
        "Sequential transcript IDs returning 200 OK to one student is IDOR."
      ],
      [
        "X37",
        "Fake Captcha Command",
        "A compromised club page pops up a 'Verify Human' box telling students to press Win+R and run a PowerShell script.",
        "ClickFix Malware",
        "Right! Defend. Taking down the injected script stops students from infecting their own laptops.",
        "Wrong! You should have defended. Real human checks never ask users to run PowerShell commands.",
        "Fake human check tricking students into running PowerShell."
      ],
      [
        "X38",
        "Flash Sale Zero Checkout",
        "Traffic jumps 9x during a real merch drop, yet 98% of clients never load assets or reach /checkout.",
        "DDoS Under Cover",
        "Right! Defend. Filtering headless bot traffic keeps the merch drop online for real buyers.",
        "Wrong! You should have defended. Scaling up pays for thousands of bots hiding inside a real sale.",
        "Hides inside a real sale, yet 98% never load assets or checkout."
      ],
      [
        "X39",
        "Mirror Rule Leak",
        "An unauthorized NGINX proxy rule quietly mirrors every POST /login body to an external IP in the background.",
        "Traffic Interception",
        "Right! Defend. Removing the rogue mirror rule stops student passwords from copying off campus.",
        "Wrong! You should have defended. Scaling NGINX sends even more copied passwords to the attacker.",
        "Hidden proxy rule silently copying every login POST to an external IP."
      ],
      [
        "X40",
        "S3 Ransomware Rename",
        "One compromised workstation renames 600 shared cloud files per minute to .enc and drops READ_TO_DECRYPT.txt.",
        "Ransomware",
        "Right! Defend. Isolating the workstation and restoring versioned backups saves the shared drive.",
        "Wrong! You should have defended. Faster storage only lets ransomware encrypt every file sooner.",
        "Mass .enc renaming plus ransom note is active ransomware."
      ],
      [
        "X41",
        "Hardcoded Mobile Key",
        "Someone decompiles the public Android APK and finds an active AWS Secret Access Key with S3 write rights.",
        "Hardcoded Secret",
        "Right! Defend. Revoking the key and using Cognito temporary credentials stops anyone abusing the APK.",
        "Wrong! You should have defended. Scaling S3 lets anyone who unpacked the APK overwrite files.",
        "Permanent AWS Secret Key extracted directly from the public APK."
      ],
      [
        "X42",
        "Email Bombing Cover",
        "An officer's inbox gets 1,200 newsletter sign-up emails in 90 seconds to bury a real AWS IAM change alert.",
        "Alert Fatigue Attack",
        "Right! Defend. Checking CloudTrail immediately uncovers the real account breach hidden by the spam.",
        "Wrong! You should have defended. Sudden email bombing is often used to hide a real security alert.",
        "1,200 spam emails sent to bury a real AWS IAM security alert."
      ],
      [
        "X43",
        "Open Docker Socket",
        "A student CTF container was launched with /var/run/docker.sock mounted, and a player just listed host containers.",
        "Container Escape",
        "Right! Defend. Removing the host Docker socket mount stops players from taking over the host node.",
        "Wrong! You should have defended. Mounting docker.sock inside a container gives root control of the host.",
        "Mounted /var/run/docker.sock allows full container escape to host."
      ],
      [
        "X44",
        "Greedy Chart Plugin",
        "A free dashboard plugin installed on the admin portal quietly requests s3:ListAllMyBuckets and secretsmanager:*.",
        "Malicious Plugin",
        "Right! Defend. Removing the plugin and rotating secrets stops it from harvesting AWS credentials.",
        "Wrong! You should have defended. A chart plugin has zero reason to read AWS Secrets Manager.",
        "UI chart plugin requesting Secrets Manager and all S3 buckets."
      ],
      [
        "X45",
        "QR Sticker Swap",
        "Attendees report a printed QR sticker pasted over the venue registration poster leading to a fake GCash page.",
        "QR Phishing",
        "Right! Defend. Removing the fake sticker and alerting guests stops attendees from paying a scammer.",
        "Wrong! You should have defended. Scaling the real site cannot stop guests scanning a fake sticker.",
        "Physical QR sticker placed over the real poster to steal payments."
      ],
      [
        "X46",
        "Spear Phish Officer",
        "An email using the exact JPCS QCU logo asks officers to re-authenticate AWS keys at jpcs-qcu-aws.net.",
        "Spear Phishing",
        "Right! Defend. Blocking the fake domain stops attackers from stealing chapter AWS credentials.",
        "Wrong! You should have defended. Copying the official logo does not make an outside .net site real.",
        "Official JPCS logo used on an external .net domain requesting AWS keys."
      ],
      [
        "X47",
        "Expired Pre-Signed Leak",
        "A private HR bucket shows downloads using a 7-day pre-signed URL accidentally posted in a public Discord channel.",
        "Credential Link Leak",
        "Right! Defend. Revoking the signing role session invalidates the leaked URL before more files leak.",
        "Wrong! You should have defended. Scaling S3 lets anyone in Discord download private HR files faster.",
        "Long-lived pre-signed URL for private HR data leaked in public Discord."
      ],
      [
        "X48",
        "Path Traversal Read",
        "Web logs show GET /download?file=../../../../etc/passwd returning 200 OK instead of a 400 validation error.",
        "Path Traversal",
        "Right! Defend. Sanitizing file paths and restricting downloads to one folder stops system file reads.",
        "Wrong! You should have defended. Scaling the web app lets attackers read sensitive server files faster.",
        "../../../../etc/passwd returning 200 OK is a path traversal flaw."
      ],
      [
        "X49",
        "GuardDuty Tor Finding",
        "AWS GuardDuty flags an IAM admin key calling DescribeInstances and GetSecretValue from a Tor exit node.",
        "Compromised Admin Key",
        "Right! Defend. Disabling the IAM key and rotating secrets cuts off the attacker immediately.",
        "Wrong! You should have defended. Admin keys reading Secrets Manager over Tor signal compromise.",
        "GuardDuty alert: IAM admin reading Secrets Manager from a Tor exit node."
      ]
    ]),

    // =========================================================================
    // SUDDEN DEATH TIE-BREAKER (6 cards: 3 Scale Up, 3 Defend)
    // =========================================================================
    ...group("tie", "scale", [
      [
        "T01",
        "Signed Alumni Stream",
        "CloudFront egress triples from 12 countries right after the alumni email goes out, with normal full video playback.",
        "Global Edge Scaling",
        "Right! Scale up. Real overseas alumni arrived from the email and are watching the full stream.",
        "Wrong! You should have scaled up. Geo-blocking those countries kicks real alumni off the broadcast.",
        "Foreign traffic matches the alumni email and normal full playback."
      ],
      [
        "T02",
        "2-Second Poll Spike",
        "1,200 valid JWT-signed votes hit /api/poll in two seconds right after the emcee opens Best Project voting.",
        "Queue Buffering",
        "Right! Scale up. Burst workers count every verified audience vote cleanly.",
        "Wrong! You should have scaled up. Valid JWTs plus the live cue confirm real audience votes.",
        "Verified JWT votes arriving right when the emcee opens voting."
      ],
      [
        "T03",
        "CTF Lab Image Pull",
        "All 40 lab machines pull the exact same SHA-256 verified Kali image from S3 at 12:50 PM before CTF starts.",
        "CDN Pre-Warming",
        "Right! Scale up. Caching the verified image gets all 40 CTF stations ready before 1:00 PM.",
        "Wrong! You should have scaled up. Blocking verified lab pulls delays the afternoon CTF.",
        "Verified SHA-256 image pulls match pre-CTF lab preparation."
      ]
    ]),
    ...group("tie", "defend", [
      [
        "T04",
        "Metadata SSRF Probe",
        "An image-fetch endpoint logs requests to http://169.254.169.254/latest/meta-data/ right before IAM alerts fire.",
        "SSRF / IMDSv2",
        "Right! Defend. Blocking internal metadata IPs and enforcing IMDSv2 stops EC2 credential theft.",
        "Wrong! You should have defended. 169.254.169.254 is the AWS metadata service targeted by SSRF.",
        "SSRF targeting AWS EC2 metadata IP 169.254.169.254."
      ],
      [
        "T05",
        "Unsigned Admin JWT",
        "Protected /api/admin routes return 200 OK for forged JWT tokens carrying alg: 'none' and no signature.",
        "JWT Verification",
        "Right! Defend. Enforcing strict cryptographic signature checks closes the admin auth bypass.",
        "Wrong! You should have defended. Accepting unsigned alg: 'none' JWTs hands out admin access.",
        "Admin routes accepting unsigned JWT alg: 'none' tokens."
      ],
      [
        "T06",
        "Rogue KMS Deletion",
        "CloudTrail shows an unknown session scheduling KMS key deletion right after re-encrypting S3 backups.",
        "Cloud Ransomware",
        "Right! Defend. Canceling key deletion and revoking the session stops cloud ransomware.",
        "Wrong! You should have defended. Re-encrypting backups plus deleting KMS keys is ransomware.",
        "S3 re-encryption paired with KMS ScheduleKeyDeletion."
      ]
    ])
  ]);
})();
