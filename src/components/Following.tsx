import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import FeedService from "../services/feed.service";
import ConnectionsService from "../services/connections.service";
import FeedItem from "./FeedItem";
import Pagination from "./Pagination";
import type { IUser } from "../types/user.type";
import type { IPost, IFollowingResponse } from "../types/post.type";

const FollowingFeed: React.FC = () => {
  const [posts, setPosts] = useState<IPost[]>([]);
  const [page, setPage] = useState<number>(1);
  const [following, setFollowing] = useState<IUser[]>([]);
  const [hasMore, setHasMore] = useState<boolean>(true);

  // Fetch list of following users
  useEffect(() => {
    const fetchFollowing = async () => {
      try {
        const data: IFollowingResponse[] =
          await ConnectionsService.getFollowing();
        setFollowing(data.map((f) => f.FollowingUser));
      } catch (err) {
        console.error("Error loading connections:", err);
      }
    };
    fetchFollowing();
  }, []);

  // Fetch feed posts from following users
  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const res = await FeedService.getFollowingFeed(page, 20);
        // Ensure res.data is typed as Post[]
        setPosts(res.data as IPost[]);
        setHasMore(res.data.length === 20);
      } catch (err) {
        console.error("Error loading posts:", err);
      }
    };
    fetchPosts();
  }, [page]);

  return (
    <div className="page-content">
      <div className="following">
        {/* Horizontal list of following users */}
        <div className="following__line">
          {following.map((u) => (
            <div key={u.id} className="following__line-space">
              <Link
                key={u.id}
                to={`/profile/${u.username}/gallery`}
                className="feed__profile"
              >
                <img
                  src={
                    u.profilephoto
                      ? `http://localhost:8080/uploads/${u.profilephoto}`
                      : "/preview.png"
                  }
                  alt={`Profile photo of ${u.username}`}
                  className="feed__profile-img"
                />
                <p className="medium">{u.username}</p>
              </Link>
            </div>
          ))}
        </div>

        {/* Posts feed */}
        <div className="following__all">
          {posts.map((post) => (
            <FeedItem key={post.id} {...post} />
          ))}
        </div>
      </div>

      {/* Pagination */}
      <Pagination
        page={page}
        totalPages={hasMore ? page + 1 : page}
        setPage={setPage}
      />
    </div>
  );
};

export default FollowingFeed;
