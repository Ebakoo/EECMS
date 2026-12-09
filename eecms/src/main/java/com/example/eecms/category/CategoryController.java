package com.example.eecms.category;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/categories")
public class CategoryController {
    public CategoryController(CategoryService categoryService, CategoryRepository categoryRepository) {
        this.categoryService = categoryService;
        this.categoryRepository = categoryRepository;
    }

    private final CategoryService categoryService;
    private final CategoryRepository categoryRepository;

    @PostMapping("/create")
    public ResponseEntity<?> createCategory(@RequestBody Category category){
        try {
        Category savedCategory = categoryService.createCategory(category);
        return ResponseEntity.status(HttpStatus.CREATED).body(savedCategory);
        }
        catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
    @GetMapping
    public ResponseEntity<List<Category>> viewAllCategories(){
        List<Category> view = categoryService.viewAllCategory();
        return ResponseEntity.ok(view);
    }

    @GetMapping("/active")
    public ResponseEntity<List<Category>> viewActiveCategories(){
        List<Category> view = categoryRepository.findAllByActiveTrue();
        return ResponseEntity.ok(view);
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> viewCategoryById(@PathVariable Long id){
        try {
            Category viewById = categoryService.findCategoryById(id);
            return ResponseEntity.ok(viewById);
        }
        catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(e.getMessage());
        }

    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateCategoryById(@PathVariable long id, @RequestBody Category category){

       try {
        Category newCategory = categoryService.updateCategory(id, category);
            return ResponseEntity.ok(newCategory);
       }
       catch (IllegalArgumentException e){
           return ResponseEntity.badRequest().body(e.getMessage());
       }
    }

    @PatchMapping("/{id}/deactivate")
    public ResponseEntity<?> deactivateCategoryById(@PathVariable long id){

       try {
        Category newCategory = categoryService.deactivateCategory(id);
        return ResponseEntity.ok(newCategory);
       }
       catch (IllegalArgumentException e){
           return ResponseEntity.status(HttpStatus.NOT_FOUND)
                   .body(e.getMessage());       }
    }
}
