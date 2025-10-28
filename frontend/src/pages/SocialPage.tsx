import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { format } from "date-fns";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ArrowLeft, Heart, MessageCircle, Share2, TrendingUp, Users } from "lucide-react";
import type { Share } from "@/types";

// Mock data
const mockShares: Share[] = [
  {
    id: "shr_1",
    userId: "usr_2",
    type: "achievement",
    achievementType: "week_streak_10",
    content: "Just hit a 10-week streak! 🔥 Consistency is key!",
    likes: 24,
    comments: 5,
    visibility: "public",
    createdAt: "2025-10-28T10:30:00Z",
  },
  {
    id: "shr_2",
    userId: "usr_3",
    type: "goal",
    goalId: "gol_123",
    content: "Completed my first marathon training goal! 26.2 miles done 🏃‍♂️",
    image: "https://via.placeholder.com/600x400",
    likes: 42,
    comments: 12,
    visibility: "public",
    createdAt: "2025-10-27T15:20:00Z",
  },
  {
    id: "shr_3",
    userId: "usr_4",
    type: "streak",
    content: "30 days of meditation 🧘 Feeling more centered every day",
    likes: 18,
    comments: 3,
    visibility: "public",
    createdAt: "2025-10-27T09:00:00Z",
  },
];

const userNames: Record<string, string> = {
  usr_2: "Sarah Johnson",
  usr_3: "Mike Chen",
  usr_4: "Emma Williams",
};

const userAvatars: Record<string, string> = {
  usr_2: "👩",
  usr_3: "👨",
  usr_4: "👩‍🦰",
};

export function SocialPage() {
  const navigate = useNavigate();
  const [shares] = useState<Share[]>(mockShares);
  const [likedPosts, setLikedPosts] = useState<Set<string>>(new Set());

  const toggleLike = (shareId: string) => {
    setLikedPosts((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(shareId)) {
        newSet.delete(shareId);
      } else {
        newSet.add(shareId);
      }
      return newSet;
    });
  };

  const ShareCard = ({ share }: { share: Share }) => {
    const isLiked = likedPosts.has(share.id);
    const userName = userNames[share.userId] || "Anonymous";
    const userAvatar = userAvatars[share.userId] || "👤";

    return (
      <Card className="p-6">
        {/* User Header */}
        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-2xl">
            {userAvatar}
          </div>
          <div>
            <h4 className="font-semibold">{userName}</h4>
            <p className="text-sm text-muted-foreground">
              {format(new Date(share.createdAt), "MMM d 'at' h:mm a")}
            </p>
          </div>
        </div>

        {/* Content */}
        <p className="text-gray-800 mb-4 whitespace-pre-wrap">{share.content}</p>

        {/* Image if present */}
        {share.image && (
          <img
            src={share.image}
            alt="Shared content"
            className="w-full rounded-lg mb-4"
          />
        )}

        {/* Type Badge */}
        {share.type === "achievement" && (
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-yellow-100 text-yellow-800 rounded-full text-sm font-medium mb-4">
            🏆 Achievement Unlocked
          </div>
        )}
        {share.type === "streak" && (
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-orange-100 text-orange-800 rounded-full text-sm font-medium mb-4">
            🔥 Streak Milestone
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center gap-4 pt-4 border-t">
          <button
            onClick={() => toggleLike(share.id)}
            className={`flex items-center gap-2 transition-colors ${
              isLiked ? "text-red-500" : "text-gray-600 hover:text-red-500"
            }`}
          >
            <Heart size={20} fill={isLiked ? "currentColor" : "none"} />
            <span className="font-medium">{share.likes + (isLiked ? 1 : 0)}</span>
          </button>
          <button className="flex items-center gap-2 text-gray-600 hover:text-blue-500 transition-colors">
            <MessageCircle size={20} />
            <span className="font-medium">{share.comments}</span>
          </button>
          <button className="flex items-center gap-2 text-gray-600 hover:text-green-500 transition-colors ml-auto">
            <Share2 size={20} />
          </button>
        </div>
      </Card>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10 shadow-sm">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button onClick={() => navigate("/")} variant="ghost" size="sm">
                <ArrowLeft size={16} className="mr-2" />
                Back
              </Button>
              <div>
                <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                  <Users size={24} className="text-blue-500" />
                  Community
                </h1>
                <p className="text-sm text-muted-foreground">
                  Share your journey and inspire others
                </p>
              </div>
            </div>
            <Button>
              <Share2 size={16} className="mr-2" />
              Share Update
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Community Stats */}
        <Card className="p-6 mb-6 bg-gradient-to-r from-blue-500 to-purple-600 text-white">
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <div className="text-3xl font-bold">2.4k</div>
              <div className="text-blue-100 text-sm">Active Users</div>
            </div>
            <div>
              <div className="text-3xl font-bold">15k</div>
              <div className="text-blue-100 text-sm">Goals Completed</div>
            </div>
            <div>
              <div className="text-3xl font-bold">520</div>
              <div className="text-blue-100 text-sm">Streaks This Week</div>
            </div>
          </div>
        </Card>

        {/* Feed */}
        <div className="space-y-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <TrendingUp size={20} />
              Recent Updates
            </h2>
            <select className="px-3 py-1 border rounded-md text-sm">
              <option>Most Recent</option>
              <option>Most Liked</option>
              <option>Following</option>
            </select>
          </div>

          {shares.map((share) => (
            <ShareCard key={share.id} share={share} />
          ))}

          {/* Load More */}
          <div className="text-center pt-4">
            <Button variant="outline">Load More Updates</Button>
          </div>
        </div>

        {/* Empty State */}
        {shares.length === 0 && (
          <Card className="p-12 text-center">
            <Users size={48} className="mx-auto mb-4 text-gray-300" />
            <h3 className="text-lg font-semibold mb-2">No Updates Yet</h3>
            <p className="text-muted-foreground mb-4">
              Be the first to share your progress with the community
            </p>
            <Button>
              <Share2 size={16} className="mr-2" />
              Share Your Progress
            </Button>
          </Card>
        )}
      </main>
    </div>
  );
}
