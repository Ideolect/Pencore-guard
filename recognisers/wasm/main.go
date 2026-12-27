// Ideolect · Pencore | pencore-guard | SPDX-License-Identifier: Apache-2.0 | (c) 2026 Mahammadali Palsaniya (Ideolect)
// Command guardwasm is the browser entry point for the core's recognisers.
// It is compiled with GOOS=js GOARCH=wasm against a pinned core commit; no core
// source is copied into the public guard repository. It exposes one global
// function that returns only class, offset, length and confidence. It has no
// network, file, log or storage access.
package main

import (
	"encoding/json"
	"syscall/js"

	"github.com/Ideolect/Pencore/internal/data/classify"
)

type scanResult struct {
	Classes   []classCount `json:"classes"`
	Truncated bool         `json:"truncated"`
}

type classCount struct {
	Class  classify.Class `json:"class"`
	Count  int            `json:"count"`
	Bands  map[string]int `json:"confidence_bands"`
	Offset int64          `json:"offset"`
	Length int            `json:"length"`
}

const (
	maxInputBytes = 1 << 20 // bounded: the browser never scans more than 1 MiB at once
	maxHits       = 1000
	minConfidence = 0
)

func scan(this js.Value, args []js.Value) any {
	if len(args) != 1 || args[0].Type() != js.TypeString {
		return errorJSON("scan expects one string")
	}
	text := args[0].String()
	if len(text) > maxInputBytes {
		text = text[:maxInputBytes]
	}
	sc := classify.Scanner{
		Options: classify.Options{MinConfidence: minConfidence, MaxHits: maxHits, KeyContext: true},
		Hits:    make([]classify.Hit, 0, 64),
	}
	hits := sc.Scan([]byte(text))
	result := scanResult{Classes: []classCount{}, Truncated: sc.Truncated}
	for _, h := range hits {
		result.Classes = append(result.Classes, classCount{
			Class:  h.Class,
			Count:  1,
			Bands:  map[string]int{classify.Band(h.Confidence): 1},
			Offset: h.Offset,
			Length: h.Length,
		})
	}
	return marshal(result)
}

func errorJSON(message string) string {
	return marshal(map[string]string{"error": message})
}

func marshal(v any) string {
	out, err := json.Marshal(v)
	if err != nil {
		return `{"error":"encode failed"}`
	}
	return string(out)
}

func main() {
	js.Global().Set("pencoreGuardScan", js.FuncOf(scan))
	select {}
}
