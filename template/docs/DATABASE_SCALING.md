# Database Scaling and Migration Guide

This guide covers production-level database scaling strategies for MongoDB, including replica sets, sharding, data migration, and seed scripts.

## Table of Contents
1. [MongoDB Replica Set Setup](#mongodb-replica-set-setup)
2. [Sharding for Horizontal Scaling](#sharding-for-horizontal-scaling)
3. [Data Seeding and Export/Import](#data-seeding-and-exportimport)
4. [Database Migration Between Clusters](#database-migration-between-clusters)
5. [Production Best Practices](#production-best-practices)

---

## MongoDB Replica Set Setup

### What is a Replica Set?

A MongoDB replica set is a group of MongoDB instances that maintain the same data set. It provides:
- **High Availability**: Automatic failover if primary node fails
- **Data Redundancy**: Multiple copies of data
- **Read Scalability**: Distribute read operations across replicas

### Setup Steps

#### 1. Update Connection String

```env
# Single node (development)
MONGO_URL=mongodb://localhost:27017/your-database

# Replica Set (production)
MONGO_URL=mongodb://primary:27017,secondary1:27017,secondary2:27017/your-database?replicaSet=rs0
```

#### 2. Configure Replica Set (Local Development)

```bash
mongod --port 27017 --dbpath /data/db1 --replSet rs0
mongod --port 27018 --dbpath /data/db2 --replSet rs0
mongod --port 27019 --dbpath /data/db3 --replSet rs0

mongosh --port 27017
```

```javascript
rs.initiate({
  _id: "rs0",
  members: [
    { _id: 0, host: "localhost:27017" },
    { _id: 1, host: "localhost:27018" },
    { _id: 2, host: "localhost:27019" }
  ]
})

rs.status()
```

#### 3. Read Preferences (Optional)

For read-heavy applications, configure read preferences in `src/config/database.ts`:

```typescript
const options: mongoose.ConnectOptions = {
  maxPoolSize: env.MONGO_MAX_POOL_SIZE,
  serverSelectionTimeoutMS: env.MONGO_SERVER_SELECTION_TIMEOUT,
  socketTimeoutMS: env.MONGO_SOCKET_TIMEOUT,
  readPreference: 'secondaryPreferred',
  readConcern: { level: 'majority' },
  writeConcern: { w: 'majority' },
};
```

---

## Sharding for Horizontal Scaling

Sharding distributes data across multiple machines (shards) to handle large datasets and high throughput. Each shard is a separate replica set.

```typescript
// Already in src/models/user-model.ts
userSchema.index({ email: 1 });
```

```bash
# In mongos shell:
sh.enableSharding("your-database")
sh.shardCollection("your-database.users", { "email": 1 })
```

---

## Data Seeding and Export/Import

### Using MongoDB Tools

```bash
# Export all users
mongoexport --uri="mongodb://localhost:27017/your-database" \
  --collection=users \
  --out=users-export.json \
  --jsonArray

# Import users
mongoimport --uri="mongodb://localhost:27017/your-database" \
  --collection=users \
  --file=users-export.json \
  --jsonArray
```

---

## Database Migration Between Clusters

```bash
# Export from source
mongodump --uri="mongodb://source-host:27017/your-database" --out=./backup

# Restore to destination
mongorestore --uri="mongodb://destination-host:27017/your-database" ./backup/your-database
```

---

## Production Best Practices

1. **Connection Pooling**: Configured via `MONGO_MAX_POOL_SIZE` in `src/config/database.ts`.
2. **Indexes**: Indexed on `email`, `createdAt`, `isDeleted`, and `isUpdated` in `src/models/user-model.ts`.
3. **Security**: Always require auth, use TLS (`mongodb+srv://`), and network isolation.
4. **Backups**: Use automated snapshots (MongoDB Atlas) or scheduled `mongodump` backups.
