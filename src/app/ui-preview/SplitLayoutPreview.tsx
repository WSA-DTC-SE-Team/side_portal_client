"use client";

import { useState } from "react";
import {
  SplitLayout,
  type SplitLayoutProps,
} from "@/components/shared/SplitLayout";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";

export function SplitLayoutPreview() {
  const [isLeftSticky, setIsLeftSticky] = useState(true);
  const [isTopSticky, setIsTopSticky] = useState(true);
  const [expandedPanel, setExpandedPanel] =
    useState<SplitLayoutProps["expandedPanel"]>(null);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-3">
        <Select
          value={isLeftSticky ? "left" : "right"}
          onValueChange={(value) => setIsLeftSticky(value === "left")}
        >
          <SelectTrigger aria-label="모바일 고정 영역">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="left">왼쪽 영역 고정</SelectItem>
            <SelectItem value="right">오른쪽 영역 고정</SelectItem>
          </SelectContent>
        </Select>
        <Select
          value={isTopSticky ? "top" : "bottom"}
          onValueChange={(value) => setIsTopSticky(value === "top")}
        >
          <SelectTrigger aria-label="모바일 고정 위치">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="top">상단 고정</SelectItem>
            <SelectItem value="bottom">하단 고정</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <p className="text-description text-muted-foreground">
        가운데 구분선을 드래그하거나 포커스한 뒤 방향키로 조절하세요. →는 왼쪽
        확장, ←는 오른쪽 확장입니다. 분할 바는 양 끝에서도 유지되며, 다시
        드래그하거나 안쪽 화살표로 분할 위치를 조절할 수 있습니다.
      </p>
      <SplitLayout
        expandedPanel={expandedPanel}
        onExpandedPanelChange={setExpandedPanel}
        leftLabel="목록 영역"
        rightLabel="상세 영역"
        mobileStickyPanel={isLeftSticky ? "left" : "right"}
        mobileStickyPosition={isTopSticky ? "top" : "bottom"}
        mobileStickyOffset={0}
        left={
          <div className="space-y-4 p-card lg:max-h-[32rem] lg:overflow-auto">
            <h3 className="text-section-title">목록 영역</h3>
            <div className="space-y-2">
              <Label htmlFor="split-search">검색 표본</Label>
              <Input
                id="split-search"
                placeholder="입력 후 확장·복원해 보세요"
              />
            </div>
            <ul className="divide-y">
              {Array.from({ length: 8 }, (_, index) => (
                <li key={index} className="py-4">
                  샘플 항목 {index + 1}
                </li>
              ))}
            </ul>
          </div>
        }
        right={
          <div className="space-y-4 p-card lg:max-h-[32rem] lg:overflow-auto">
            <h3 className="text-section-title">상세 영역</h3>
            <div className="space-y-2">
              <Label htmlFor="split-memo">메모 표본</Label>
              <Textarea
                id="split-memo"
                placeholder="확장해도 입력한 내용이 유지됩니다"
              />
            </div>
            {Array.from({ length: 12 }, (_, index) => (
              <p key={index} className="border-t pt-4 text-muted-foreground">
                상세 내용 표본 {index + 1}. 모바일에서 스크롤하며 고정 영역의
                위치를 확인하세요.
              </p>
            ))}
          </div>
        }
      />
    </div>
  );
}
