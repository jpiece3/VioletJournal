import { Switch, Route } from "wouter";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "@/lib/api";
import Home from "@/pages/home";
import EntryDetail from "@/pages/entry-detail";
import NotFound from "@/pages/not-found";

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/entry/:id" component={EntryDetail} />
        <Route component={NotFound} />
      </Switch>
    </QueryClientProvider>
  );
}
