package com.example.assestmangamentaccount.controller;

import com.example.assestmangamentaccount.model.GoodsReceivedNote;
import com.example.assestmangamentaccount.service.GoodsReceivedNoteService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/grns")
@RequiredArgsConstructor
public class GoodsReceivedNoteController {

    private final GoodsReceivedNoteService grnService;

    @GetMapping
    public List<GoodsReceivedNote> getAll() {
        return grnService.findAll();
    }

    @GetMapping("/{id}")
    public GoodsReceivedNote getById(@PathVariable Long id) {
        return grnService.findById(id);
    }

    @GetMapping("/purchase-order/{poId}")
    public List<GoodsReceivedNote> getByPurchaseOrder(@PathVariable Long poId) {
        return grnService.findByPurchaseOrder(poId);
    }

    @PostMapping
    public ResponseEntity<GoodsReceivedNote> create(@Valid @RequestBody GoodsReceivedNote grn) {
        return ResponseEntity.status(HttpStatus.CREATED).body(grnService.create(grn));
    }

    @PostMapping("/{id}/accept")
    public GoodsReceivedNote accept(@PathVariable Long id) {
        return grnService.accept(id);
    }

    @PutMapping("/{id}")
    public GoodsReceivedNote update(@PathVariable Long id, @Valid @RequestBody GoodsReceivedNote grn) {
        return grnService.update(id, grn);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        grnService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
