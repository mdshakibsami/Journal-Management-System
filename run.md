# MongoDB (terminal 1)
docker start jms-mongo || docker run -d --name jms-mongo -p 27017:27017 -v jms-mongo-data:/data/db mongo:7 --replSet rs0
sleep 2
docker exec jms-mongo mongosh --quiet --eval "try { rs.status() } catch (e) { rs.initiate() }"

# Server (terminal 2)
cd server
npm install
[ -f .env ] || cp .env.example .env
npm run dev

# client (terminal 3)
cd client
npm install
[ -f .env ] || cp .env.example .env
npm run dev
