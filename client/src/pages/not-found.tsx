import { Card, CardContent } from "@/components/ui/card";
import { AlertCircle } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-gray-50 p-4">
      <Card className="w-full max-w-md mx-4 shadow-xl border-0 rounded-3xl overflow-hidden">
        <CardContent className="pt-12 pb-12 text-center space-y-6">
          <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto text-red-500 mb-4">
            <AlertCircle className="h-10 w-10" />
          </div>
          
          <div className="space-y-2">
            <h1 className="text-3xl font-black text-gray-900">Oops!</h1>
            <p className="text-lg text-gray-500 font-medium">This page wandered off somewhere...</p>
          </div>

          <Link href="/">
            <Button className="rounded-full px-8 py-6 text-lg font-bold shadow-lg shadow-primary/20 bg-primary hover:bg-primary/90 hover:scale-105 transition-all">
              Go Back Home
            </Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
